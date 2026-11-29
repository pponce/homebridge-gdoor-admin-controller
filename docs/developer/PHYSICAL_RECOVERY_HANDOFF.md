# Physical movement recovery handoff

## Objective and source

Allow a fresh configured physical button or keypad action to retry eligible
movement failures with confirmed not-closed feedback. A rejected PIN is permitted
for that action; confirmed closure must prevent unlocking and motor actuation.
Document the existing fully-open endpoint integration and its recovery semantics.

Repository: pponce/homebridge-gdoor-admin-controller
Branch: fix/physical-recovery-20261129
Base: d8d85322909721d3d3c102df433b699a13945c47 (0.4.56)

## Implemented

- Separate physical recovery admission for movement timeouts/reversals.
- Fresh reads before unlock and immediately before the relay write; one pulse
  with release cleanup, no automatic retries or queued input.
- Full bolt retraction/settling for uncertain-direction recovery; stable closed
  confirmation before extension. Preserve other hardware/storage/feedback holds.
- Rejected keypad entries at closure are refused, including closure during
  admission, bolt preparation, settling and motor-driver preparation.
- Runtime status identifies Manual retry available, including the real live
  deCONZ event path. No API shape or persistent configuration change.
- Public guide: docs/manual-recovery.md. Both endpoint states, between-endpoint
  uncertainty, conflicting/unavailable feedback and supervised checks are covered.

## Validation and limits

50 focused tests passed across physical recovery, live input and pulse motor.
The controller regression selection previously passed all 217 tests. Broader
local testing is limited by unavailable npm dependencies; registry access is
blocked in this workspace. Hosted CI passed all eight jobs for implementation commit
c38c17abd75139e41e33894996fef7c694d489e4: full unit/protocol and package checks
on Node 22/24/26.13.0, three Homebridge smoke combinations, and browser/config-UI
checks on Node 24/26.13.0. Run: https://github.com/pponce/homebridge-gdoor-admin-controller/actions/runs/46208085981.
Draft PR: https://github.com/pponce/homebridge-gdoor-admin-controller/pull/17.
No physical hardware, installed service or npm publication was changed.

A pulse may close, stop or open farther when only not-closed is established.
The owner accepts this for deliberate physical retries, including rejected PINs.
Busy attempts discard presses until closure or movement timeout; a later fresh
press is required. Sensor reads and hardware actuation are not atomic, so a
sensor-reporting delay or external movement after the last read remains a limit.

## Exact next steps

1. Review draft PR #17; all eight hosted checks passed for the implementation commit.
2. With a person present, validate normal controls, supervised reversal/retry,
   closure races, bolt sequencing and repeated-input behavior.
3. Version 0.4.57 GitHub release and owner-run npm publication were authorized.
   Publish with scripts/publish-npm.sh pinned to the release commit; live
   installation remains a separate step.
4. When a fully-open sensor is installed, select and validate it through normal
   setup; test both endpoints, neither endpoint, sensor loss and conflict.
   Do not silently fall back to timer certainty when a required sensor fails.
