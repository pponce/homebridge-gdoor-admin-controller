# Retry an incomplete movement from a physical control

After a movement timeout or detected reversal, a configured physical button or
keypad can request another attempt through its opener relay. A fresh action
requests exactly one pulse. The controller never repeats the pulse automatically
or switches the request to a different opener connection.

The Controller page shows **Manual retry available** when the current fault and
configured input qualify. This is preliminary eligibility; the operation reads
devices again before acting. Normal input rearming and keypad enrollment checks
still apply. HomeKit and the web keypad do not use this physical recovery path.

## Button and PIN behavior

| Current feedback | Physical recovery behavior |
| --- | --- |
| Confirmed closed, invalid keypad entry | No bolt-unlock command or motor pulse. |
| Confirmed closed, valid keypad entry or button press | Normal configured opening behavior, when the controller is ready. |
| Not closed after an eligible movement failure | A fresh button press or valid/invalid physical keypad outcome can request one recovery pulse. |
| Required feedback unavailable or contradictory | No recovery pulse. Resolve the feedback problem first. |

A relay pulse has the opener's normal button semantics. With only a closed
sensor, not-closed does not distinguish fully open, partially open or moving.
The pulse may close, stop or open the door farther. A retry is an explicit
physical-control action, not a promise of closing direction.

A rejected PIN remains rejected for authentication. Its use as a not-closed
control action does not authenticate the person or permit opening a confirmed
closed door. The controller checks closure before unlocking and again before
motor actuation, including after the relay driver's identity checks. These
checks minimize the close-versus-command race; sensor reads and physical relay
actuation are not atomic. Delayed sensor reporting or external movement after
the last read cannot be eliminated by this software.

## What a recovery attempt does

1. Verify a supported movement fault, current device feedback, relay identity
   and inactive state. Disabled/obstruction flags remain enforced. Tailwind
   lockout alone is allowed only when both existing input and relay permissions
   permit operation during lockout.
2. Read the position before any unlock. If the door has closed, cancel the
   recovery pulse. A rejected keypad outcome must not become an open request.
3. Retract the bolt if necessary, including when its command-based position is
   unknown. Wait for retraction feedback/acknowledged estimate, opening-side
   settling and pulse release. The zero-wait closing shortcut does not apply
   when the next movement direction is uncertain. Command-based bolt feedback
   remains an estimate of the physical bolt.
4. Recheck the position and issue one pulse through the control's configured
   relay. Keep the actual position uncertain unless an endpoint sensor proves it.
5. Wait for stable closed-sensor confirmation, then perform the normal bolt
   extension checks and settling. Successful completion clears the active fault;
   the previous fault remains in history.

There is no fixed limit on the number of manual retries. Each accepted fresh
action authorizes one pulse. While an attempt is running, additional presses are
discarded rather than queued. If closure is not confirmed before Movement timeout, the attempt ends
with a movement fault and another fresh physical action may retry after rearming.
Observation and page refresh never initiate a retry. If the door closes later
through an independent control, normal read-only fault recovery applies and does
not automatically extend the bolt.

Eligible faults are door_open_timeout, door_close_timeout,
closed_confirmation_timeout, interrupted_travel_timeout, open_reversed and
close_reversed. Uncertain writes, relay release failures, bolt faults, device
identity conflicts, missing sensors, storage faults, maintenance and restart
holds are not overridden. A failed or ambiguous actuator write is never replayed.

## Adding fully-open feedback

Configure a supported fully-open endpoint through **Garage doors → Devices** and
select sensor-confirmed opening under **Behavior**. A spare Tailwind sensor
input can supply this endpoint, or a supported Homebridge contact sensor can be
selected. Keep the existing closed-position sensor. Complete the normal setup
review and supervised endpoint checks after changing the mapping.

| Closed sensor | Fully-open sensor | Position used by the controller |
| --- | --- | --- |
| Active | Inactive | Closed; invalid PIN does not actuate. |
| Inactive | Active | Fully open; an explicit physical retry can start from a known endpoint. |
| Inactive | Inactive | Between endpoints; a manual retry remains a single pulse with uncertain direction. |
| Active | Active | Conflicting feedback; recovery blocked. |

During normal sensor-based closing, returning to fully open after departure can
be recognized as a reversal. During manual recovery, open feedback reports the
endpoint but never authorizes an automatic extra pulse. The attempt still waits
for stable closure or its timeout. Reaching fully open does not erase the
historical movement fault or prove that the safety beam caused the reversal.

If a selected sensor becomes unavailable or returns conflicting feedback, the
controller holds instead of silently replacing that feedback with a timer.
There is no new assumption about bolt position or infrared-beam status.

Validate normal opening/closing, a supervised reversal, partial stopping,
fresh-button and invalid-PIN retry, closure during a pending keypad event,
sensor loss/conflict, and bolt sequencing before relying on a new installation.

## A retry during an active close attempt

With interruption enabled for the same physical input, a fresh action can pulse
the opener while its original close attempt is still active. An opener may have
already reversed independently after a beam obstruction, so that pulse can
result in closing even though the controller expects reopening. If closed
feedback arrives after the acknowledged pulse, the controller completes its
normal stable-closure and bolt checks under the existing movement deadline.
It does not send another motor pulse. Opening that returns to closed without
such a close-interruption action still reports a reversal fault.

This behavior also uses configured two-endpoint feedback. Missing or conflicting
feedback and failed or ambiguous actuator writes remain faults. The controller
cannot use opener beeps to decide whether its own operation has finished.
