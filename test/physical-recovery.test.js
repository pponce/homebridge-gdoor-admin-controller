import test from 'node:test';
import assert from 'node:assert/strict';
import { MovementEngine } from '../src/engine.js';
import { InputRouter } from '../src/input-routing.js';
import { PulseMotor } from '../src/pulse-motor.js';
import { Fault } from '../src/fault.js';

function fixture({ sensor = false, doorOnly = false, lockout = false } = {}) {
  const s = { now: 0, door: sensor ? 'open' : 'not-closed', locked: false, active: false,
    writes: [], snapshots: [], faults: [], lockout, disabled: false, obstruction: false,
    journal: { inProgress: false, fault: false } };
  const clock = { now: () => s.now, wall: () => 100000 + s.now, sleep: async ms => {
    s.now += ms; await s.onSleep?.();
    if (s.closeAt !== undefined && s.now >= s.closeAt) s.door = 'closed';
  } };
  const relay = { capabilities: { inactiveWriteIdempotent: true },
    read: async () => ({ active: s.active }),
    write: async (active, { beforeWrite } = {}) => {
      if (active) await s.beforeRelay?.();
      await beforeWrite?.();
      s.active = active; s.writes.push(['motor', active, s.now]);
      if (active) {
        await s.onPulse?.();
        if (s.ambiguous) throw new Fault('motor_write_ambiguous');
      } else if (s.releaseFails) { s.active = true; throw new Fault('motor_relay_release_unconfirmed'); }
    } };
  const motor = new PulseMotor({ relay, clock, openPulseMs: 100, closePulseMs: 100, readOnly: false, interruption: true });
  const bolt = { capabilities: { separateRelays: true, commandBased: true },
    invalidate: () => { s.locked = null; },
    read: async () => ({ locked: s.locked, evidence: 'command' }),
    write: async (locked, { beforeWrite, onAcknowledged } = {}) => {
      await s.beforeBolt?.(locked); await beforeWrite?.();
      if (s.boltFails) throw new Fault('bolt_write_ambiguous');
      s.locked = locked; s.writes.push(['bolt', locked, s.now]); onAcknowledged?.();
    } };
  const engine = new MovementEngine({ clock, bolt, boltControlEnabled: !doorOnly,
    door: { capabilities: { directional: true, ...(sensor ? { openSensor: true } : {}) },
      read: async () => {
        await s.beforeRead?.();
        if (s.readError) throw new Fault(s.readError);
        return { door: s.door, evidence: s.door === 'closed' || !sensor ? 'closed-sensor' : s.door === 'open' ? 'open-sensor' : 'position-sensors',
          lockout: s.lockout, disabled: s.disabled, blocked: s.lockout || s.disabled, obstruction: s.obstruction };
      }, write: async c => s.writes.push(['primary', c]) },
    motorPaths: { relay: motor }, lockoutMotorPaths: ['relay'],
    journal: { read: async () => s.journal, write: async v => {
      if (s.storageFails) throw new Fault('journal_write_failed'); s.journal = v;
    } }, recordFault: async fault => s.faults.push(fault), publish: snapshot => s.snapshots.push(snapshot),
    feedback: { opening: sensor ? 'sensor' : 'timed', closing: 'sensor', bolt: 'command', allowEstimatedBolting: false },
    timing: { pollMs: 50, motionTimeoutMs: 500, boltTimeoutMs: 200, openingMs: 200, closingMs: 200,
      openRetractSettleMs: 100, closeRetractSettleMs: 0, closedStableMs: 100, boltSettleMs: 0 } });
  const profiles = ['button', 'keypad'].map(kind => ({ id: kind, enabled: true, source: { type: 'deconz', kind },
    trigger: kind === 'button' ? 1002 : 'native-outcome', action: kind === 'button' ? 'toggle' : 'keypad',
    motorPath: 'relay', busyBehavior: 'interrupt', allowDuringOpenerLockout: true, rearmSeconds: 0, timing: {} }));
  const router = new InputRouter(engine, profiles, clock); let sequence = 0;
  const arm = id => router.arm(id, { session: 'live', sequence, value: id === 'button' ? 1002 : 'rejected' });
  const event = (id, value) => ({ session: 'live', sequence: ++sequence, value: value ?? (id === 'button' ? 1002 : 'rejected'),
    epoch: router.epoch, snapshot: false, receivedAt: clock.now(), occurredAt: clock.wall() });
  const offer = (id = 'keypad', value, alarmDisarmed = true) => {
    arm(id); return router.offer(id, event(id, value), router.capture(id), { alarmDisarmed });
  };
  return { s, engine, router, motor, clock, arm, event, offer,
    fault: async (reason = 'interrupted_travel_timeout') => {
      await engine.initialize(); engine.update({ target: 'closed' }); await engine.fail(reason);
    } };
}

for (const id of ['button', 'keypad']) for (const sensor of [false, true]) {
  test(`${id} retries a movement timeout with ${sensor ? 'two endpoints' : 'closed-only feedback'} and locks after stable closure`, async () => {
    const f = fixture({ sensor }); await f.fault();
    assert.equal(f.router.context(id).mode, 'recovery');
    assert.equal(f.s.locked, null);
    f.s.onPulse = () => { f.s.door = 'not-closed'; f.s.closeAt = f.s.now + 200; };
    const result = await f.offer(id);
    assert.equal(result.accepted, true); assert.equal(result.result.fault, null);
    assert.equal(result.result.phase, 'closed'); assert.equal(f.s.locked, true);
    assert.deepEqual(f.s.writes.map(x => x.slice(0, 2)), [['bolt', false], ['motor', true], ['motor', false], ['bolt', true]]);
    assert.ok(f.s.writes[1][2] - f.s.writes[0][2] >= 100, 'recovery waits for retraction despite zero close delay');
    assert.ok(f.s.writes[3][2] >= f.s.closeAt + 100);
    assert.equal(f.s.snapshots.some(x => x.openEstimated || x.closeEstimated), false);
    assert.equal(f.s.journal.fault, false); assert.equal(f.s.journal.inProgress, false);
  });
}

test('failed manual attempt never invents opening or retries; another fresh press can retry', async () => {
  const f = fixture(); await f.fault();
  const result = await f.offer();
  assert.equal(result.result.fault, 'interrupted_travel_timeout');
  assert.equal(f.s.writes.filter(x => x[0] === 'motor' && x[1]).length, 1);
  assert.equal(f.s.writes.some(x => x[0] === 'bolt' && x[1]), false);
  assert.equal(f.s.snapshots.some(x => x.phase === 'opening' || x.phase === 'closing' || x.openEstimated), false);
  const before = f.s.writes.length; await f.engine.observe();
  assert.equal(f.s.writes.length, before);
  f.s.onPulse = () => { f.s.closeAt = f.s.now + 150; };
  assert.equal((await f.offer('button')).result.fault, null);
});

for (const busyBehavior of ['drop', 'interrupt']) for (const locked of [true, false, null]) {
  test(`invalid PIN at confirmed closed does not touch bolt or motor (${busyBehavior}, bolt ${locked})`, async () => {
    const f = fixture(); f.s.door = 'closed'; f.s.locked = locked; await f.engine.initialize();
    f.router.profiles.get('keypad').busyBehavior = busyBehavior;
    assert.equal((await f.offer()).accepted, false); assert.deepEqual(f.s.writes, []);
  });
}

for (const stage of ['before admission read', 'before unlock write', 'during settling', 'before motor write']) {
  test(`closure wins invalid-PIN recovery race ${stage}`, async () => {
    const f = fixture(); await f.fault();
    if (stage === 'before admission read') f.s.beforeRead = () => { f.s.door = 'closed'; };
    if (stage === 'before unlock write') f.s.beforeBolt = locked => { if (!locked) f.s.door = 'closed'; };
    if (stage === 'during settling') f.s.onSleep = () => { f.s.door = 'closed'; };
    if (stage === 'before motor write') f.s.beforeRelay = () => { f.s.door = 'closed'; };
    await f.offer();
    assert.equal(f.s.writes.some(x => x[0] === 'motor' && x[1]), false);
    if (stage.startsWith('before admission') || stage.startsWith('before unlock')) assert.equal(f.s.writes.some(x => x[0] === 'bolt' && !x[1]), false);
    assert.equal(f.engine.state.fault, 'interrupted_travel_timeout');
  });
}

test('a rejected PIN with stale open phase cannot unlock a freshly closed door in the ordinary path', async () => {
  const f = fixture(); await f.engine.initialize(); f.engine.update({ phase: 'open', openEstimated: true });
  f.s.door = 'closed'; f.s.locked = true;
  await f.offer(); assert.deepEqual(f.s.writes, []); assert.equal(f.engine.state.fault, null);
});

for (const reason of ['motor_write_ambiguous', 'motor_relay_release_unconfirmed', 'bolt_write_ambiguous', 'bolt_retract_timeout',
  'door_read_failed', 'door_sensor_conflict', 'door_open_sensor_invalid', 'journal_write_failed']) {
  test(`physical retry does not bypass ${reason}`, async () => {
    const f = fixture(); await f.fault(reason); assert.equal(f.router.context('keypad').eligible, false);
    assert.equal((await f.offer()).accepted, false); assert.deepEqual(f.s.writes, []);
  });
}

for (const field of ['disabled', 'obstruction', 'readError', 'boltFails', 'storageFails']) {
  test(`late ${field} blocks recovery writes to the motor`, async () => {
    const f = fixture(); await f.fault();
    f.s[field] = field === 'readError' ? 'door_read_failed' : true;
    await f.offer(); assert.equal(f.s.writes.some(x => x[0] === 'motor' && x[1]), false);
    assert.ok(f.engine.state.fault);
  });
}

for (const reason of ['ambiguous', 'releaseFails']) test(`recovery ${reason} never causes another pulse`, async () => {
  const f = fixture(); await f.fault(); f.s[reason] = true;
  await f.offer(); assert.equal(f.s.writes.filter(x => x[0] === 'motor' && x[1]).length, 1);
  assert.equal(f.s.writes.some(x => x[0] === 'bolt' && x[1]), false);
  assert.equal(f.router.context('keypad').eligible, false);
});

test('duplicate, expired, inhibited and busy receipts cannot queue recovery', async () => {
  const f = fixture(); await f.fault(); f.arm('keypad');
  const e = f.event('keypad'), receipt = f.router.capture('keypad'); f.s.closeAt = 300;
  let busyAttempt;
  f.s.onSleep = async () => { if (!busyAttempt) busyAttempt = f.offer('button'); };
  await f.router.offer('keypad', e, receipt);
  assert.equal((await busyAttempt).accepted, false);
  assert.equal((await f.router.offer('keypad', e, receipt)).accepted, false);
  assert.equal(f.s.writes.filter(x => x[0] === 'motor' && x[1]).length, 1);
  const g = fixture(); await g.fault(); g.arm('keypad'); const old = g.router.capture('keypad');
  g.s.now += 3001; assert.equal((await g.router.offer('keypad', g.event('keypad'), old)).accepted, false);
  g.router.inhibited = () => true; assert.equal((await g.offer()).accepted, false); assert.deepEqual(g.s.writes, []);
});

test('HomeKit and virtual keypad never obtain physical movement recovery', async () => {
  const f = fixture(); await f.fault();
  for (const source of ['homekit', 'virtual-keypad']) await assert.rejects(f.router.builtin(source, 'close'), /engine_unavailable/);
  assert.deepEqual(f.s.writes, []);
});

test('lockout still requires both existing permission gates', async () => {
  const f = fixture({ lockout: true }); await f.fault();
  f.router.profiles.get('keypad').allowDuringOpenerLockout = false;
  assert.equal((await f.offer()).accepted, false);
  f.router.profiles.get('keypad').allowDuringOpenerLockout = true; f.engine.lockoutMotorPaths.clear();
  assert.equal((await f.offer()).accepted, false);
  f.engine.lockoutMotorPaths.add('relay'); f.s.onPulse = () => { f.s.closeAt = f.s.now + 150; };
  assert.equal((await f.offer()).result.fault, null);
});

test('door-only recovery never touches bolt drivers', async () => {
  const f = fixture({ doorOnly: true }); await f.fault(); f.s.onPulse = () => { f.s.closeAt = f.s.now + 150; };
  assert.equal((await f.offer()).result.fault, null); assert.equal(f.s.writes.some(x => x[0] === 'bolt'), false);
});

test('open endpoint after reversal does not pulse automatically or clear the movement failure', async () => {
  const f = fixture({ sensor: true }); await f.fault('close_reversed');
  for (let i = 0; i < 3; i++) await f.engine.observe();
  assert.equal(f.engine.state.fault, 'close_reversed'); assert.deepEqual(f.s.writes, []);
  assert.equal(f.router.context('keypad').mode, 'recovery');
});


test('slow final relay preparation does not consume the configured pulse interval', async () => {
  const f = fixture(); await f.fault();
  f.s.beforeRelay = () => { f.s.now += 250; };
  f.s.onPulse = () => { f.s.closeAt = f.s.now + 200; };
  await f.offer();
  const writes = f.s.writes.filter(x => x[0] === 'motor');
  assert.equal(writes[1][2] - writes[0][2], 100);
});

for (const failure of ['door_open_sensor_invalid', 'door_sensor_conflict']) test(`required open feedback ${failure} blocks manual recovery`, async () => {
  const f = fixture({ sensor: true }); await f.fault(); f.s.readError = failure;
  await f.offer();
  assert.deepEqual(f.s.writes, []); assert.equal(f.engine.state.fault, failure);
});
