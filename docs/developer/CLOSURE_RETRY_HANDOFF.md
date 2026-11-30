# Closure after close interruption — handoff

Repository: pponce/homebridge-gdoor-admin-controller
Base: b80f5c701a948ab26b2a003e31f830a3a1062f56 (0.4.57)
Release: 0.4.58

## Objective and evidence

Complete stable closure and bolting after a fresh physical keypad action closes
a door whose independent opener already reversed. Reported endpoint state was
closed with open_reversed held, unknown command-based bolt and no pending bolt
work. The user waited for beeps to stop before retrying. Timing against the
controller deadline was not captured; the test reproduces the matching path,
not a proven reconstruction of every live event.

## Implementation

An acknowledged physical interruption of a close attempt permits subsequent
closed-sensor arrival to return to the caller's normal stable-close/extend path.
The flag exists only within that operation and is never restored from a fault
or startup. Apply to timed-open and two-endpoint paths. Set target closed before
confirmation; preserve all deadline, read, retraction, extension and relay checks.
No automatic extra pulse and no general open_reversed fault-clearing policy.

## Validation

Two new keypad cases reproduced open_reversed before the change. All 156 focused
engine, interruption, input, live-input, recovery, pulse and sensor tests pass
after the change, including no bolting for original opening reversal, read loss,
bolt conflict, unstable closure and failed interruption output cleanup.
Hosted release checks must pass before the automatic GitHub release publishes.

## Next steps

User authorized the fix, GitHub release and an owner-run npm publication script.
Verify the release workflow, provide the exact tagged commit to publish-npm.sh,
then perform supervised physical validation of the reported sequence. Existing
fault holds are not automatically erased by the source update. Installation and
physical acceptance remain separate from source publication.

## Hosted smoke-test scheduling

The first release run passed unit/protocol jobs but two Homebridge smoke jobs
hit settings/apply controller_busy during an idle observation. Runtime.apply
checks assertIdle before consuming the review token or mutating settings.
The smoke harness now retries only this explicit HTTP 409 controller_busy
settings rejection for up to five seconds. Other errors, transport ambiguity
and all hardware commands remain non-retried. Production code is unchanged by
this test-harness correction. Re-run full hosted checks for the release commit.
