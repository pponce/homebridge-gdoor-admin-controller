import { performance } from 'node:perf_hooks';
import { Fault, requireValue } from './fault.js';
import { faultCode, retryableRead } from './controller-faults.js';
import { TravelEstimate, followInterruptedTravel } from './interruption.js';

const systemClock = { now: () => performance.now(), sleep: ms => new Promise(resolve => setTimeout(resolve, ms)) };
const defaults = Object.freeze({ pollMs: 500, boltTimeoutMs: 10000, motionTimeoutMs: 45000,
  openRetractSettleMs: null, closeRetractSettleMs: null, closedStableMs: 2000,
  boltSettleMs: 2000, openingMs: 20000, closingMs: 20000, interruptedOpenMarginMs: 1000 });
const code = error => error instanceof Fault ? error.message : 'unexpected_adapter_error';
const commandSampleMaxAgeMs = 1500;
const movementFailures = new Set(['door_open_timeout', 'door_close_timeout', 'closed_confirmation_timeout', 'interrupted_travel_timeout', 'open_reversed', 'close_reversed']);
const lockoutOnly = sample => sample.lockout === true && sample.disabled === false && sample.blocked === true;

/** Single-assembly worker shared by every admitted input.
 * No action in construction, initialization, observe(), or state publication.
 */
export class MovementEngine {
  constructor({ door, bolt, boltControlEnabled = true, journal, feedback, timing = {}, motorPaths = {}, lockoutMotorPaths = [], clock = systemClock, publish = () => {}, recordFault = async () => {} }) {
    requireValue(typeof boltControlEnabled === 'boolean', 'engine_feedback_invalid');
    this.boltControlEnabled = boltControlEnabled;
    this.door = door; this.bolt = boltControlEnabled ? bolt : null; this.journal = journal; this.clock = clock; this.publish = publish;
    this.recordFault = recordFault;
    this.feedback = { ...feedback }; this.timing = { ...defaults, ...timing };
    for (const key of ['openRetractSettleMs', 'closeRetractSettleMs']) this.timing[key] ??= this.timing.boltSettleMs;
    requireValue(motorPaths && typeof motorPaths === 'object' && !Object.hasOwn(motorPaths, 'primary'), 'engine_motor_paths_invalid');
    this.motorPaths = new Map([['primary', door], ...Object.entries(motorPaths)]);
    this.lockoutMotorPaths = new Set(lockoutMotorPaths);
    this.motor = door; this.interruptionAllowed = false; this.interruptionRequest = null;
    this.travel = null; this.partialOwner = null; this.autoClosePending = false;
    requireValue(['sensor', 'timed'].includes(feedback.opening) && ['sensor', 'timed'].includes(feedback.closing) &&
      (!boltControlEnabled || ['position', 'relay'].includes(feedback.bolt) || feedback.bolt === 'command' && bolt?.capabilities?.commandBased === true) && typeof feedback.allowEstimatedBolting === 'boolean', 'engine_feedback_invalid');
    requireValue(Object.keys(timing).every(key => Object.hasOwn(defaults, key)) &&
      Object.values(this.timing).every(value => Number.isFinite(value) && value >= 0 && value <= 300000) &&
      ['pollMs', 'boltTimeoutMs', 'motionTimeoutMs', 'openingMs', 'closingMs'].every(key => this.timing[key] > 0), 'engine_timing_invalid');
    this.busy = false; this.observation = null; this.initialized = false; this.stopped = false; this.lastBolt = null;
    this.boltOperation = null;
    this.state = { phase: 'starting', door: 'unknown', bolt: boltControlEnabled ? 'unknown' : 'disabled', target: null,
      openEstimated: false, closeEstimated: false, fault: null, externalUnlockOverride: false,
      ...(this.bolt?.capabilities?.commandBased ? { boltEstimated: false } : {}) };
  }

  snapshot() { return structuredClone({ ...this.state, busy: this.busy, restartCloseAvailable: this.restartCloseAvailable() }); }
  restartCloseAvailable() {
    return this.state.reconciling === true && this.state.door === 'not-closed' && !this.state.fault &&
      !this.state.unavailable && this.door.capabilities?.directional === true;
  }
  acceptsFreshCommand(command, motorPath = 'primary') {
    return !this.state.reconciling && !['opening', 'closing'].includes(this.state.door) ||
      command === 'close' && motorPath === 'primary' && this.restartCloseAvailable();
  }
  physicalLockoutRecovery(motorPath) {
    return this.lockoutMotorPaths.has(motorPath) && this.motorPaths.get(motorPath)?.capabilities?.pulse === true && lockoutOnly(this.state) &&
      this.state.closedObservedDuringFault === true && !this.state.unavailable &&
      (this.state.fault === 'door_blocked' || movementFailures.has(this.state.fault));
  }
  physicalMovementRecovery(motorPath, allowLockout = false) {
    // Preliminary eligibility only. Admission and every actuator callback read
    // devices again; idle poll timing must not make button eligibility flicker.
    return movementFailures.has(this.state.fault) && !this.state.unavailable && !this.state.reconciling &&
      !this.stopped &&
      this.feedback.closing === 'sensor' && this.motorPaths.get(motorPath)?.capabilities?.pulse === true &&
      ['open', 'not-closed'].includes(this.sample?.door) &&
      ['closed-sensor', 'open-sensor', 'position-sensors'].includes(this.sample?.evidence) &&
      !this.sample.obstruction && (!this.sample.blocked || allowLockout && this.lockoutMotorPaths.has(motorPath) && lockoutOnly(this.sample));
  }
  requireNotClosed(sample) {
    if (this.notClosedOnly && sample.door === 'closed') throw new Fault('keypad_closed');
  }
  update(changes) { Object.assign(this.state, changes); this.publish(this.snapshot()); }
  checkRunning() {
    requireValue(!this.stopped, 'operation_interrupted');
    if (this.boltOperation?.error) throw this.boltOperation.error;
  }
  stop() {
    this.stopped = true; this.admitInterruption(false); this.bolt?.stop?.();
    if (this.bolt?.capabilities?.retainsCommand || this.bolt?.capabilities?.commandBased) this.update({ bolt: 'unknown', boltEstimated: false });
    for (const motor of this.motorPaths.values()) motor.stop?.();
  }
  isRetracted(sample) { return !this.boltControlEnabled || sample.locked === false; }
  admitInterruption(allowed) {
    this.interruptionAllowed = allowed && this.interruptionOperation && this.interruptionRequest === null;
    if (!allowed) this.interruptionRequest = null;
  }
  requestInterruption() {
    if (!this.interruptionAllowed || this.interruptionRequest !== null) return false;
    this.interruptionRequest = this.clock.now(); this.interruptionAllowed = false; return true;
  }
  takeInterruption() {
    if (this.interruptionRequest === null) return false;
    const age = this.clock.now() - this.interruptionRequest; this.interruptionRequest = null;
    requireValue(age >= 0 && age <= 1500, 'interruption_request_expired'); return true;
  }

  async initialize({ acknowledge = false } = {}) {
    requireValue(!this.initialized && !this.busy, 'engine_already_initialized');
    this.busy = true; this.startupRetry = false;
    let cleanJournal = false;
    try {
      this.checkRunning();
      const previous = await this.journal.read();
      this.checkRunning();
      requireValue(previous && typeof previous.inProgress === 'boolean' && typeof previous.fault === 'boolean', 'journal_invalid');
      if (previous.fault) await this.recordFault({ reason: faultCode(previous.reason) ?? 'previous_run_requires_review', at: previous.at ?? null });
      cleanJournal = true;
      this.restartObservation = previous.inProgress || previous.fault;
      const sample = await this.read({ allowLockout: true });
      requireValue(sample.door === 'closed' || !sample.locked, 'startup_bolt_state_requires_review');
      // A two-output bolt cannot recover an interrupted/uncertain command from
      // two OFF reports. An explicit check acknowledges the hold without replay.
      if (this.bolt?.capabilities?.separateRelays && (previous.fault || previous.inProgress))
        requireValue(acknowledge, faultCode(previous.reason) ?? 'bolt_previous_command_requires_review');
      // An old fault is history, not evidence of a current physical problem.
      // Storage-integrity failures still need an explicit check after repair.
      requireValue(acknowledge || !previous.fault || !['journal_invalid', 'journal_write_failed'].includes(previous.reason), previous.reason);
      const reconciling = (this.restartObservation && !['closed', 'open'].includes(sample.door)) || ['opening', 'closing'].includes(sample.door);
      if (this.restartObservation) await this.journal.write({ inProgress: reconciling, fault: false });
      this.update({ phase: ['closed', 'open', 'opening', 'closing'].includes(sample.door) ? sample.door : 'position-unknown',
        target: sample.door === 'opening' ? 'open' : sample.door === 'closing' ? 'closed' : null,
        reconciling, fault: null, faultAt: null });
      this.initialized = true;
    } catch (error) {
      // Shutdown while a startup read is outstanding must not manufacture a
      // durable fault. Active-operation interruption still follows fail().
      if (!this.stopped) {
        if (cleanJournal && retryableRead(code(error))) {
          this.startupRetry = true;
          this.update({ phase: 'unavailable', unavailable: code(error), fault: null, faultAt: null });
        } else await this.fail(code(error));
      }
    }
    finally { this.busy = false; }
    return this.snapshot();
  }

  async read({ observationOnly = false, allowLockout = this.physicalRelayOperation === true } = {}) {
    this.checkRunning();
    const sampledAt = this.clock.now();
    const [door, bolt] = await Promise.all([this.door.read(), this.boltControlEnabled ? this.bolt.read() : null]);
    for (const motor of this.motorPaths.values()) if (typeof motor.verifyIdle === 'function') await motor.verifyIdle();
    this.checkRunning();
    requireValue(door && ['closed', 'open', 'not-closed', 'opening', 'closing'].includes(door.door) &&
      typeof door.blocked === 'boolean' && typeof door.obstruction === 'boolean' &&
      (!this.boltControlEnabled || bolt && (typeof bolt.locked === 'boolean' || bolt.locked === null && this.bolt.capabilities?.separateRelays)), 'unknown_state');
    if (this.boltControlEnabled) requireValue(bolt.evidence === this.feedback.bolt, 'bolt_feedback_mismatch');
    this.lastBolt = bolt?.locked ?? null;
    // The transport evidence and user's configured meaning must both agree.
    // Disabled is absence of bolt evidence, never a fabricated unlocked report.
    const sample = { ...door, locked: bolt?.locked ?? null, boltEvidence: bolt?.evidence ?? 'disabled' };
    this.sample = sample; this.sampledAt = sampledAt; this.observedAt = Date.now();
    this.update({ door: sample.door, bolt: this.boltControlEnabled ? sample.locked === null ? 'unknown' : sample.locked ? 'locked' : 'unlocked' : 'disabled',
      ...(this.bolt?.capabilities?.retainsCommand || this.bolt?.capabilities?.commandBased ?
        { boltEstimated: sample.locked !== null && (this.bolt.capabilities.commandBased || bolt.estimated === true) } : {}),
      obstruction: sample.obstruction, lockout: sample.lockout ?? null, disabled: sample.disabled ?? null, blocked: sample.blocked, ...(sample.door !== 'closed' ? { closedObservedDuringFault: false } : {}), unavailable: null });
    if (!observationOnly) {
      requireValue(!door.blocked || allowLockout && lockoutOnly(door), 'door_blocked');
      requireValue(!door.obstruction, 'obstruction');
    }
    return sample;
  }

  async fail(reason) {
    if (this.bolt?.capabilities?.retainsCommand || this.bolt?.capabilities?.commandBased) { this.bolt.invalidate?.(); this.update({ bolt: 'unknown', boltEstimated: false }); }
    this.admitInterruption(false); this.travel = null; this.partialOwner = null; this.autoClosePending = false;
    this.initialized = false; this.startupRetry = false; this.recoveryClosedSince = null;
    reason = faultCode(reason) ?? 'unexpected_adapter_error';
    this.recoverableInterruptedClose = reason === 'interrupted_travel_timeout' && this.state.target === 'closed';
    const faultAt = new Date().toISOString();
    try { await this.journal.write({ inProgress: false, fault: true, reason, at: faultAt }); }
    catch { reason = 'journal_write_failed'; }
    try { await this.recordFault({ reason, at: faultAt }); }
    catch { reason = 'journal_write_failed'; }
    this.update({ inferredObstruction: movementFailures.has(reason) || reason === 'door_blocked' && this.state.lockout === true && ['opening', 'closing'].includes(this.state.phase), closedObservedDuringFault: false, phase: 'fault', fault: reason, faultAt, unavailable: null, openEstimated: false, closeEstimated: false });
  }

  // Fault monitoring never operates a motor or bolt, including after recovery.
  // Unknown/ambiguous writes and physical contradictions retain their holds.
  async observeFault() {
    const previousBolt = this.lastBolt;
    try {
      const sample = await this.read({ observationOnly: true });
      if (previousBolt === true && sample.locked === false) this.update({ externalUnlockOverride: true });
      const closed = sample.door === 'closed' && sample.evidence === 'closed-sensor';
      requireValue(closed || !sample.locked, 'startup_bolt_state_requires_review');
      if (!closed) this.recoveryClosedSince = null;
      else this.recoveryClosedSince ??= this.clock.now();
      const stable = closed && this.clock.now() - this.recoveryClosedSince >= this.timing.closedStableMs;
      const recoverable = ['door_close_timeout', 'closed_confirmation_timeout', 'door_blocked'].includes(this.state.fault) || this.state.fault === 'interrupted_travel_timeout' && this.recoverableInterruptedClose;
      if (stable && recoverable && !sample.blocked && !sample.obstruction) {
        await this.journal.write({ inProgress: false, fault: false });
        this.initialized = true;
        this.update({ phase: 'closed', target: 'closed', fault: null, faultAt: null, reconciling: false,
          closedObservedDuringFault: false, inferredObstruction: false, openEstimated: false, closeEstimated: false });
      } else {
        this.update({ closedObservedDuringFault: stable, ...(stable ? { inferredObstruction: false } : {}),
          phase: stable ? 'closed' : 'fault', ...(stable ? { target: 'closed' } : {}),
          openEstimated: false, closeEstimated: false });
      }
      this.autoClosePending = false;
    } catch (error) {
      this.recoveryClosedSince = null;
      if (!this.stopped) {
        if (retryableRead(code(error))) this.update({ unavailable: code(error), closedObservedDuringFault: false });
        else await this.fail(code(error));
      }
    }
    return this.snapshot();
  }

  async observe() {
    requireValue((this.initialized || this.state.fault) && !this.stopped && !this.busy && !this.observation, 'engine_unavailable');
    // Routine reads must not repeatedly disarm inputs or reject HomeKit writes.
    // An admitted operation claims busy immediately and waits for this read to
    // finish before it journals intent or operates any output.
    const observation = this.state.fault ? this.observeFault() : this.observeOnce();
    this.observation = observation;
    try { return await observation; }
    finally { if (this.observation === observation) this.observation = null; }
  }

  async observeOnce() {
    const previousBolt = this.lastBolt; const previousDoor = this.state.door;
    try {
      const sample = await this.read({ allowLockout: true });
      if (this.state.reconciling) {
        // Reattach to physical feedback only. No replay, timer reconstruction or
        // automatic bolt operation follows a movement interrupted by restart.
        const terminal = ['closed', 'open'].includes(sample.door);
        requireValue(sample.door === 'closed' || !sample.locked, 'startup_bolt_state_requires_review');
        if (terminal && this.restartObservation) await this.journal.write({ inProgress: false, fault: false });
        this.autoClosePending = false;
        this.update({ phase: ['closed', 'open', 'opening', 'closing'].includes(sample.door) ? sample.door : 'position-unknown',
          target: sample.door === 'open' || sample.door === 'opening' ? 'open' : sample.door === 'closed' || sample.door === 'closing' ? 'closed' : null,
          reconciling: !terminal, unavailable: null });
        return this.snapshot();
      }
      const changes = {};
      if (previousBolt === true && sample.locked === false) changes.externalUnlockOverride = true;
      // Outside an operation, observed endpoints/direction supersede the last
      // command's target (e.g. an OEM remote closed a door we opened). Otherwise
      // auto-bolting retains Open intent and HomeKit reports Opening again.
      // A command admitted during this read waits for it before setting intent.
      if (sample.door === 'closed') {
        if (this.boltControlEnabled && previousDoor !== 'closed' && previousDoor !== 'unknown' && !sample.blocked) this.autoClosePending = true;
        if (sample.blocked) this.autoClosePending = false;
        this.travel = null; this.partialOwner = null;
        Object.assign(changes, { phase: 'closed', target: 'closed', openEstimated: false, closeEstimated: false });
      }
      else if (sample.door === 'open') {
        this.travel = null; this.partialOwner = null;
        Object.assign(changes, { phase: 'open', target: 'open', openEstimated: false, closeEstimated: false });
      }
      else if (['opening', 'closing'].includes(sample.door)) Object.assign(changes, {
        phase: sample.door, target: sample.door === 'opening' ? 'open' : 'closed', openEstimated: false, closeEstimated: false });
      else if (this.partialOwner && sample.door === 'not-closed') {
        requireValue(this.isRetracted(sample), 'bolt_extended_at_partial_stop'); changes.phase = 'stopped-estimated';
      } else if (!this.state.openEstimated) Object.assign(changes, { phase: 'position-unknown', closeEstimated: false });
      changes.unavailable = null;
      this.update(changes);
    } catch (error) {
      // Transient idle read loss does not erase the previous bolt observation or
      // invent a recovered travel estimate. Identity/physical conflicts latch.
      if (this.stopped) return this.snapshot();
      if (retryableRead(code(error))) {
        this.update({ phase: 'unavailable', unavailable: code(error), openEstimated: false, closeEstimated: false });
      } else await this.fail(code(error));
    }
    return this.snapshot();
  }

  async wait(predicate, timeoutMs, failure) {
    const deadline = this.clock.now() + timeoutMs;
    for (;;) {
      const sample = await this.read();
      if (predicate(sample)) return sample;
      requireValue(this.clock.now() < deadline, failure);
      await this.clock.sleep(Math.min(this.timing.pollMs, deadline - this.clock.now()));
    }
  }

  async hold(duration, predicate, failure) {
    const deadline = this.clock.now() + duration;
    for (;;) {
      requireValue(predicate(await this.read()), failure);
      if (this.clock.now() >= deadline) return;
      await this.clock.sleep(Math.min(this.timing.pollMs, deadline - this.clock.now()));
    }
  }

  async finishBoltPulse() {
    const operation = this.boltOperation;
    if (!operation) return;
    await operation.completion;
    if (operation.error) throw operation.error;
    if (this.boltOperation === operation) this.boltOperation = null;
  }

  // Settling and travel may overlap a pulse, but the same worker retains its
  // completion/error until OFF is checked. Drain it before any next direction.
  async writeBolt(locked, beforeWrite = () => this.checkRunning()) {
    await this.finishBoltPulse(); this.checkRunning();
    if (!this.bolt.capabilities?.commandBased) {
      await this.bolt.write(locked, { beforeWrite });
      return this.clock.now();
    }
    let acknowledge, reject;
    const accepted = new Promise((resolve, fail) => { acknowledge = resolve; reject = fail; });
    const operation = { completion: null, error: null };
    this.boltOperation = operation;
    operation.completion = this.bolt.write(locked, { beforeWrite,
      onAcknowledged: () => acknowledge(this.clock.now()),
    }).then(() => {}, error => { operation.error = error; reject(error); });
    const at = await accepted;
    this.checkRunning();
    return at;
  }

  async settleBolt(at, duration, predicate, failure) {
    await this.hold(Math.max(0, duration - (this.clock.now() - at)), predicate, failure);
  }

  async retract(closing, checked = null) {
    const sample = checked ?? await this.read();
    requireValue(!['opening', 'closing'].includes(sample.door), 'external_movement');
    if (!this.boltControlEnabled) return { sample, at: this.sampledAt, retractionRequestedAt: null };
    const settling = closing ? this.timing.closeRetractSettleMs : this.timing.openRetractSettleMs;
    let retractionRequestedAt = null;
    let settlingAt = this.clock.now();
    // For zero-wait closing, acknowledge one OFF command when needed, then
    // monitor its outcome during travel. Never invent an OFF observation.
    if (sample.locked !== false) {
      settlingAt = retractionRequestedAt = await this.writeBolt(false, async () => {
        this.checkRunning();
        if (this.notClosedOnly) this.requireNotClosed(await this.read());
      });
    }
    if (!closing || settling > 0 && sample.locked !== false || this.bolt.capabilities?.separateRelays) {
      await this.wait(s => this.isRetracted(s), this.timing.boltTimeoutMs, 'bolt_retract_timeout');
      retractionRequestedAt = null;
    }
    if (settling > 0 || !closing) await this.settleBolt(settlingAt, settling,
      s => this.isRetracted(s) && !['opening', 'closing'].includes(s.door), 'bolt_retract_confirmation_lost');
    return { sample: this.sample, at: this.sampledAt, retractionRequestedAt };
  }

  async execute(command, { motorPath = 'primary', timing = {}, interruption = false, owner = null, physicalInput = false, allowDuringOpenerLockout = false, movementRecovery = false, notClosedOnly = false } = {}) {
    requireValue(['open', 'close', 'unlock', 'lock', 'observed-close'].includes(command), 'command_invalid');
    requireValue(this.boltControlEnabled || ['open', 'close'].includes(command), 'bolt_control_disabled');
    requireValue(!this.busy, 'controller_busy');
    const relayOperation = physicalInput === true && allowDuringOpenerLockout === true && this.lockoutMotorPaths.has(motorPath) && ['open', 'close'].includes(command) && this.motorPaths.get(motorPath)?.capabilities?.pulse === true;
    const recovery = relayOperation && this.physicalLockoutRecovery(motorPath);
    const retry = movementRecovery === true && physicalInput === true && command === 'close' && this.physicalMovementRecovery(motorPath, allowDuringOpenerLockout);
    requireValue(!movementRecovery || retry, 'engine_unavailable');
    requireValue((this.initialized && !this.state.fault || recovery || retry) && !this.stopped, 'engine_unavailable');
    requireValue(this.acceptsFreshCommand(command, motorPath), 'controller_observing_movement');
    requireValue(command !== 'observed-close' || !this.state.externalUnlockOverride, 'manual_unlock_override');
    requireValue(this.motorPaths.has(motorPath), 'motor_path_unavailable');
    requireValue(Object.keys(timing).every(key => ['openRetractSettleMs', 'closeRetractSettleMs', 'openingMs', 'closingMs'].includes(key)) &&
      Object.entries(timing).every(([key, value]) => Number.isFinite(value) && value >= (key.includes('Retract') ? 0 : 1) && value <= 300000), 'engine_input_timing_invalid');
    requireValue(!this.partialOwner || command === 'close' && owner === this.partialOwner && interruption === true,
      'partial_stop_requires_original_input');
    const selected = this.motorPaths.get(motorPath);
    requireValue(!interruption || selected.capabilities?.interruption === true &&
      (this.feedback.opening === 'timed' || this.feedback.opening === 'sensor' && this.door.capabilities?.openSensor === true) &&
      this.feedback.closing === 'sensor',
      'interruption_not_supported');
    const previousTiming = this.timing;
    const previousFault = { fault: this.state.fault, faultAt: this.state.faultAt, initialized: this.initialized };
    this.busy = true; // Claim ownership synchronously, before any await.
    this.notClosedOnly = notClosedOnly === true || retry;
    this.interruptionOperation = interruption; this.operationOwner = owner; this.autoClosePending = false;
    this.motor = selected; this.physicalRelayOperation = relayOperation; this.timing = { ...this.timing, ...timing };
    try {
      if (this.observation) await this.observation;
      this.checkRunning();
      requireValue(this.initialized && !this.state.fault || relayOperation && this.physicalLockoutRecovery(motorPath) || retry && this.physicalMovementRecovery(motorPath, allowDuringOpenerLockout), this.state.fault ?? 'engine_unavailable');
      this.autoClosePending = false;
      if (recovery) {
        const fresh = await this.read();
        requireValue(fresh.door === 'closed' && fresh.evidence === 'closed-sensor', 'door_position_requires_review');
        this.initialized = true;
        this.update({ fault: null, faultAt: null, inferredObstruction: false, closedObservedDuringFault: false, phase: 'closed' });
      }
      if (this.notClosedOnly) this.requireNotClosed(await this.read());
      await this.journal.write({ inProgress: true, fault: false }); // Durable intent before any actuator request.
      this.update({ reconciling: false, externalUnlockOverride: command === 'unlock', target: command === 'open' ? 'open' : command === 'close' ? 'closed' : this.state.target });
      const sample = await this.read();
      this.requireNotClosed(sample);
      requireValue(!['opening', 'closing'].includes(sample.door), 'external_movement');
      if (retry) {
        await this.retryPhysicalMovement(sample);
      } else if (command === 'unlock') {
        const at = await this.writeBolt(false);
        await this.wait(s => this.isRetracted(s), this.timing.boltTimeoutMs, 'bolt_retract_timeout');
        await this.settleBolt(at, this.timing.openRetractSettleMs, s => this.isRetracted(s), 'bolt_retract_confirmation_lost');
      } else if (command === 'lock' || command === 'observed-close') {
        requireValue(sample.door === 'closed' && this.feedback.closing === 'sensor' && sample.evidence === 'closed-sensor', 'locking_requires_closed_sensor');
        await this.confirmClosed(this.clock.now() + this.timing.motionTimeoutMs);
        if (!this.sample.locked) await this.extend(false);
        else await this.hold(this.timing.boltSettleMs, s => s.door === 'closed' && s.locked, 'close_or_bolt_confirmation_lost');
        this.update({ phase: 'closed', closeEstimated: false, openEstimated: false });
      } else if (command === 'close' && sample.door === 'closed' && sample.locked && this.feedback.closing === 'sensor') {
        await this.hold(this.timing.closedStableMs, s => s.door === 'closed' && s.locked, 'closed_confirmation_lost');
        this.update({ phase: 'closed', closeEstimated: false, openEstimated: false });
      } else {
        if (this.boltControlEnabled) this.update({ phase: 'unbolting' });
        const checked = await this.retract(command === 'close', command === 'close' ? sample : null);
        if (command === 'open') await this.open(); else await this.close(checked);
      }
      // Keep durable intent and busy ownership until every pulse is released.
      await this.finishBoltPulse();
      this.checkRunning();
      await this.journal.write({ inProgress: Boolean(this.partialOwner), fault: false });
    } catch (error) {
      if (code(error) !== 'keypad_closed') this.bolt?.invalidate?.();
      try { await this.finishBoltPulse(); } catch (cleanupError) {
        // Cancellation cannot hide a failed relay release.
        if (code(error) === 'keypad_closed' || code(cleanupError) === 'bolt_relay_release_unconfirmed') error = cleanupError;
      }
      if (code(error) === 'keypad_closed') {
        // Closure won the race. Never turn a rejected keypad outcome into an
        // opening/unlock request, nor erase an unrelated pre-existing fault.
        try { await this.journal.write(previousFault.fault ? { inProgress: false, fault: true, reason: previousFault.fault, at: previousFault.faultAt } : { inProgress: false, fault: false }); }
        catch { await this.fail('journal_write_failed'); return this.snapshot(); }
        this.initialized = previousFault.initialized;
        this.update({ phase: previousFault.fault ? 'fault' : 'closed', target: 'closed', fault: previousFault.fault, faultAt: previousFault.faultAt });
        return this.snapshot();
      }
      if (this.stopped && (code(error) === 'operation_interrupted' || retryableRead(code(error)))) {
        // The durable intent already exists. A routine shutdown keeps enablement
        // and resumes observation next boot; ambiguous writes still latch below.
        this.initialized = false;
        this.update({ phase: 'position-unknown', reconciling: true, openEstimated: false, closeEstimated: false });
      } else await this.fail(code(error));
    }
    finally { this.boltOperation = null; this.notClosedOnly = false; this.admitInterruption(false); this.interruptionOperation = false; this.operationOwner = null; this.physicalRelayOperation = false; this.motor = this.door; this.timing = previousTiming; this.busy = false; }
    return this.snapshot();
  }

  async motorCommand(command, checked = null) {
    await this.motor.write(command, { beforeWrite: async () => {
      this.checkRunning();
      const age = checked ? this.clock.now() - checked.at : Infinity;
      // Reuse closing's initial check while recent; slow adapter preparation
      // must re-read instead of acting on an indefinitely old OFF observation.
      const fresh = !this.notClosedOnly && command === 'close' && checked && age >= 0 && age <= commandSampleMaxAgeMs ? checked.sample : await this.read();
      this.requireNotClosed(fresh);
      const retracting = command === 'close' && this.timing.closeRetractSettleMs === 0 && checked?.retractionRequestedAt != null &&
        this.clock.now() - checked.retractionRequestedAt < this.timing.boltTimeoutMs;
      requireValue((this.isRetracted(fresh) || retracting) && (command === 'open' ? fresh.door === 'closed' : ['open', 'not-closed'].includes(fresh.door)), 'motor_precondition_lost');
    } });
  }

  async retryPhysicalMovement(sample) {
    // A fresh physical request authorizes one pulse, never a direction estimate
    // or an automatic retry. Full-open feedback supplies position, not consent.
    this.admitInterruption(false);
    this.update({ phase: 'position-unknown', target: 'closed', openEstimated: false, closeEstimated: false });
    await this.retract(false, sample); // No zero-wait close shortcut with unknown direction.
    await this.finishBoltPulse();
    await this.motorCommand('close');
    const deadline = this.clock.now() + this.timing.motionTimeoutMs;
    for (;;) {
      const fresh = await this.read();
      requireValue(this.isRetracted(fresh), 'bolt_retract_confirmation_lost');
      if (fresh.door === 'closed' && fresh.evidence === 'closed-sensor') {
        await this.confirmClosed(deadline);
        await this.extend(false);
        this.initialized = true;
        this.update({ phase: 'closed', target: 'closed', fault: null, faultAt: null, inferredObstruction: false,
          closedObservedDuringFault: false, openEstimated: false, closeEstimated: false });
        return;
      }
      requireValue(['open', 'not-closed'].includes(fresh.door), 'external_movement');
      this.update({ phase: fresh.door === 'open' ? 'open' : 'position-unknown' });
      requireValue(this.clock.now() < deadline, 'interrupted_travel_timeout');
      await this.clock.sleep(Math.min(this.timing.pollMs, deadline - this.clock.now()));
    }
  }

  async open() {
    const sample = await this.read();
    requireValue(this.isRetracted(sample), 'bolt_extended_before_motion');
    if (sample.door === 'open' && this.feedback.opening === 'sensor') return this.update({ phase: 'open', openEstimated: false, closeEstimated: false });
    if (sample.door === 'not-closed' && this.feedback.opening === 'timed' && this.state.openEstimated) return this.update({ phase: 'open' });
    requireValue(sample.door === 'closed', 'opening_requires_known_start');
    if (this.interruptionOperation) {
      this.travel = this.feedback.opening === 'timed' ? new TravelEstimate(this.timing.openingMs) : null;
      await followInterruptedTravel(this, 'opening', true); return;
    }
    this.update({ phase: 'opening', openEstimated: false, closeEstimated: false });
    const deadline = this.clock.now() + this.timing.motionTimeoutMs;
    await this.motorCommand('open'); // No retry or fallback to another route.
    let departed = null;
    for (;;) {
      const fresh = await this.read();
      requireValue(this.isRetracted(fresh), 'bolt_extended_during_open');
      requireValue(fresh.door !== 'closing' && !(departed !== null && fresh.door === 'closed'), 'open_reversed');
      if (fresh.door === 'open' && this.feedback.opening === 'sensor') return this.update({ phase: 'open' });
      if (fresh.door !== 'closed' && departed === null) departed = this.clock.now();
      if (this.feedback.opening === 'timed' && departed !== null && this.clock.now() - departed >= this.timing.openingMs) {
        return this.update({ phase: 'open', openEstimated: true });
      }
      requireValue(this.clock.now() < deadline, 'door_open_timeout');
      await this.clock.sleep(Math.min(this.timing.pollMs, deadline - this.clock.now()));
    }
  }

  async confirmClosed(deadline) {
    let since = null;
    for (;;) {
      const sample = await this.read();
      requireValue(sample.door !== 'opening', 'close_reversed');
      if (sample.door === 'closed') {
        if (since === null) since = this.clock.now();
        if (this.clock.now() - since >= this.timing.closedStableMs) return;
      } else since = null;
      requireValue(this.clock.now() < deadline, 'closed_confirmation_timeout');
      await this.clock.sleep(Math.min(this.timing.pollMs, deadline - this.clock.now()));
    }
  }

  async close(checked = null) {
    let sample = checked?.sample ?? await this.read();
    requireValue(this.isRetracted(sample) || this.timing.closeRetractSettleMs === 0 && checked?.retractionRequestedAt != null, 'bolt_extended_before_motion');
    requireValue(!['opening', 'closing'].includes(sample.door), 'external_movement');
    if (this.interruptionOperation) {
      if (sample.door !== 'closed') {
        if (this.feedback.opening === 'timed') this.travel ??= new TravelEstimate(this.timing.openingMs, this.timing.openingMs);
        const result = await followInterruptedTravel(this, 'closing', false, checked);
        if (!result.closed) return;
        await this.confirmClosed(result.deadline);
      } else await this.confirmClosed(this.clock.now() + this.timing.motionTimeoutMs);
      this.travel = null; this.partialOwner = null; this.admitInterruption(false);
      await this.extend(false);
      this.update({ phase: 'closed', closeEstimated: false, openEstimated: false }); return;
    }
    let started = this.clock.now(); const deadline = started + this.timing.motionTimeoutMs;
    const senseOpen = this.feedback.opening === 'sensor' && this.door.capabilities?.openSensor === true;
    let openDeparted = sample.door !== 'open';
    this.update({ phase: 'closing', openEstimated: false, closeEstimated: false });
    if (!(sample.door === 'closed' && this.feedback.closing === 'sensor' && sample.evidence === 'closed-sensor')) await this.motorCommand('close', checked);
    started = this.clock.now(); // A timed close allows full travel after the command acknowledgement.
    let closedSince = null; let retractPending = checked?.retractionRequestedAt ?? null;
    for (;;) {
      sample = await this.read();
      requireValue(sample.door !== 'opening' && !(senseOpen && openDeparted && sample.door === 'open'), 'close_reversed');
      if (sample.door !== 'open') openDeparted = true;
      // An observed extension during closing gets one OFF attempt. The original
      // travel deadline remains in force; no second motor command is allowed.
      if (sample.locked) {
        closedSince = null;
        if (retractPending === null) {
          retractPending = await this.writeBolt(false);
        }
        requireValue(this.clock.now() - retractPending < this.timing.boltTimeoutMs, 'bolt_retract_timeout');
      } else {
        requireValue(this.isRetracted(sample), 'bolt_retract_confirmation_lost');
        retractPending = null;
        const physical = this.feedback.closing === 'sensor' && sample.door === 'closed' && sample.evidence === 'closed-sensor';
        const estimated = this.feedback.closing === 'timed' && this.clock.now() - started >= this.timing.closingMs;
        if (physical || estimated) {
          if (closedSince === null) closedSince = this.clock.now();
          if (this.clock.now() - closedSince >= this.timing.closedStableMs) {
            if (estimated && this.boltControlEnabled) requireValue(this.feedback.allowEstimatedBolting, 'estimated_bolting_not_allowed');
            await this.extend(estimated);
            return this.update({ phase: 'closed', closeEstimated: estimated });
          }
        } else closedSince = null;
      }
      requireValue(this.clock.now() < deadline, 'door_close_timeout');
      await this.clock.sleep(Math.min(this.timing.pollMs, deadline - this.clock.now()));
    }
  }

  async extend(estimated) {
    if (!this.boltControlEnabled) return;
    const closed = s => estimated ? !['opening', 'closing'].includes(s.door) : s.door === 'closed' && s.evidence === 'closed-sensor';
    const fresh = await this.read();
    requireValue((this.isRetracted(fresh) || fresh.locked === null && this.bolt.capabilities?.separateRelays) && closed(fresh), 'closed_confirmation_lost');
    const at = await this.writeBolt(true, async () => {
      this.checkRunning();
      // Releasing the opposite relay takes time. Check closure again immediately
      // before the separate lock output can turn ON.
      if (this.bolt.capabilities?.separateRelays) requireValue(closed(await this.read()), 'closed_confirmation_lost');
    });
    await this.wait(s => { requireValue(closed(s), 'closed_confirmation_lost'); return s.locked; }, this.timing.boltTimeoutMs, 'bolt_extend_timeout');
    await this.settleBolt(at, this.timing.boltSettleMs, s => closed(s) && s.locked, 'close_or_bolt_confirmation_lost');
  }
}
