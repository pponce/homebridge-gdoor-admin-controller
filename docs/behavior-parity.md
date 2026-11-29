# Runtime behavior inventory

Reviewed source: `pponce/garageDoorController` at `7d4e0f04e4ef3631e721e571adb292cf11988e87`. Reference files: controller/garage_controller.py, controller/deconz_bolt.py, scripts/garage_service.py, scripts/aqara_button_service.py, scripts/keypad_service.py, and private_extensions/controller/{extension,keypad,runtime,settings}.py. No household configuration, runtime credentials or original Git history was imported. The JavaScript engine is a new implementation tested against the reviewed behavior.

The inventory below describes intended behaviors and implemented test boundaries, not complete equivalence to the original. The first physical tests exposed defects in HomeKit reporting and input admission. The [field-name mapping](settings-mapping.md) records corresponding, missing and new controls. Settings from the old controller are not imported automatically.

Known gaps from the source audit: five configurable notification/reconciliation controls are absent; the original service required two healthy observations after an idle outage while this implementation recovers after one; the original commissioned Aqara input used a polling release gate while this implementation uses a generalized WebSocket listener; timing defaults, accepted ranges and related-field validation are not identical. The 0.4.3 status/input correction does not resolve those additional gaps. Version 0.4.4 adds a fixed bounded garage terminal-notification policy (immediate plus two repeats, two seconds apart), but does not restore the five configurable fields or bolt reconciliation. The old example file is stale for the retired second pre-bolt wait; use the original settings validator and current page when comparing behavior.

| Behavior | Implemented boundary |
| --- | --- |
| HomeKit / virtual keypad use Tailwind; physical controls use the assigned relay | Shared worker, native adapters and real loopback HTTP/WebSocket tests |
| Stop opening / reverse closing through an optional pulse path | Bounded pulse cleanup, partial-travel estimate, same-input continuation, sensor-closure race tests |
| Opening confirms retraction; closing uses its configured wait | Owner-requested change in 0.4.4: skip redundant OFF; zero-wait close starts after any needed OFF acknowledgement and monitors retraction during travel; positive wait confirms OFF then settles. Never an automatic motor retry or route fallback |
| Closed-sensor departure starts estimated full opening | Tailwind not-closed stays distinct from physical fully-open |
| Stable closed confirmation then one bolt extension and settle | Fresh reads and unexpected-extension correction; timed closing requires explicit estimated-bolting policy |
| Manual external unlock override | Preserved until next operation/restart; no startup auto-bolt |
| External OEM remote or independent door control | Idle endpoint/direction feedback reconciles both phase and target. A newly observed closure can enter the existing automatic bolt sequence, with no motor pulse; auto-bolt disablement and manual unlock overrides remain effective. Tailwind not-closed alone never establishes direction or full opening |
| Idle outage vs active failure | Fresh idle reads can recover; active failure latches a durable hold. Eligible movement faults allow a fresh physical relay retry with not-closed feedback; other holds remain enforced. See [manual recovery](manual-recovery.md). |
| Restart during motion or partial stop | Owner-requested 0.4.26 change: retain commissioning and resume observation without replay. Confirmed endpoints restore readiness; incomplete feedback remains unconfirmed. A new directional Tailwind Close is allowed; relay toggles wait for confirmed position. 0.4.27 separately retains the Enabled setting during all faults. Startup rechecks old faults against current feedback; unresolved conditions still block commands. Recovery never replays a write |
| Physical keypad | Enrolled source/alarm checks, live freshness/epoch gate, native deCONZ disarm, no legacy alarm-disarm writes |
| Virtual keypad | Pre-PIN eligibility receipt, two-second expiry, fresh alarm verification, primary motor route, no PIN forwarding |
| Settings / maintenance | Revision-checked shared profiles, durable pause, original transaction hooks, physical confirmations when Homebridge restarts |
| Optional bolt control (0.4.48) | Default enabled. Explicit opt-out preserves mapping, preferences and garage identity; skips bolt drivers, credentials, reads, writes and delays, rejects lock commands, suppresses automatic bolting and removes only the bolt tile. Door-only mode retains door feedback, routes, keypad eligibility, interruptions, restart and ambiguity protections. Mode changes require setup review; replacement identities are checked on re-enable. |
| Separate bolt outputs (0.4.49) | Explicitly select two deCONZ outputs. Maintained mode releases the opposite output before ON. Momentary mode pulses the selected output, default 0.2s. One required Lock tile controls both. Position is estimated after a pulse and unknown after restart; an unknown start requests retraction before motor operation. Ambiguous/interrupted pair commands retain a review hold. Single-relay defaults and approval hashes are preserved. |
| Combined Garage Door / optional Lock | Stable cached UUIDs; SET enters worker; state updates never become commands |

The runtime is connected but starts with every new assembly uncommissioned. Drivers remain read-only by default. Discovery and probes never actuate; automatic bolting is separately admitted only after an observed closure while commissioned. Current release checks and remaining physical acceptance are recorded in status.md. Supported behavior is tested with synthetic devices; this does not establish timings or wiring on the owner's hardware.

## Hardware protocol references

- [Tailwind local API](https://github.com/Scott--R/Tailwind_Local_Control_API): local TOKEN header, dev_st reads, door_op open/close. No stop/reverse command is assumed.
- [Tailwind local control key setup](https://gotailwind.zendesk.com/hc/en-us/articles/42573968819725-How-do-I-get-my-local-control-key-for-my-Tailwind-garage-door-controller).
- Direct deCONZ adapter behavior is taken from the reviewed existing controller: pin bridge/endpoint/type/model/manufacturer, require reachable boolean relay feedback, validate exact write acknowledgement, never retry an uncertain write.

- Fault observation intentionally continues after movement failure. It performs no hardware writes, preserves manual unlock, and cannot replay ambiguous commands. Confirmed stable closed may restore displayed Closed while independent control faults remain. Only closed-outcome timeouts and cleared opener-blocked holds recover automatically; no automatic bolting follows fault recovery.
- Explicit Tailwind reboot is a separate troubleshooting action, never a motor route or automatic lockout reset. Optional contact reporting distinguishes real lockout from disabled status and communication loss.


### 0.4.42 intentional recovery/display changes

Configured physical **button/keypad** inputs using a pulse motor route may operate while Tailwind reports lockout=true, disabled=false. HomeKit, virtual keypad, generic switch routes and automatic bolting do not gain that exception. Existing receipt, PIN/outcome, motor identity/idle, bolt retraction, known start/direction, same-input interruption, busy/restart/maintenance/storage and no-retry checks remain. Initialization and idle observation preserve lockout as an independent status. A prior movement/lockout fault permits a new physical recovery only once fresh stable closed-sensor feedback is present; unrelated faults never qualify. Uncertain not-closed position remains held rather than guessed for a toggle.

Movement timeouts/unexpected reversals and Tailwind lockout arising during movement infer obstruction; idle lockout, read loss and intentional same-input stop/reverse do not. The raw adapter obstruction remains separate. Fresh not-closed feedback during this inferred fault publishes HomeKit Current Open / Target Open / Obstruction true solely for display. Internally the operation remains faulted, its target is retained, and fully open is not confirmed. Stable closed feedback clears the inferred indication and publishes Closed/Closed; independent lockout/faults retain their own holds. Missing/stale feedback still reports unavailable. Apple Home tile wording/rendering requires owner observation.
