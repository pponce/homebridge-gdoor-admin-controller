## 2026-11-29 — 0.4.58 closure after physical interruption

See [the implementation handoff](developer/CLOSURE_RETRY_HANDOFF.md) for reproduction, validation and release scope.

## 2026-11-29 — Physical movement recovery candidate

Implementation, validation boundaries and next steps are recorded in
[the recovery handoff](developer/PHYSICAL_RECOVERY_HANDOFF.md). Runtime behavior
and fully-open sensor setup are described in [manual recovery](manual-recovery.md).
No version change or deployment is included.

## 2026-10-28 — 0.4.56 Node runtime compatibility

The owner reported that upgrading Homebridge from Node 24 to Node 26 left the
controller loaded but the optional web panel stopped. The panel's exact-major
whitelist rejected the runtime before attempting startup. The owner requested
attempting newer runtimes and reporting actual failures, and authorized a GitHub
release followed by an owner-run Git update and npm publication.

Remove the manager/history version gates and the publisher's exact-major check.
Resolve the real built-in SQLite API when starting the enabled service, prefer
Database with DatabaseSync fallback, and expose a specific sanitized capability
error when loading fails. The disabled service remains lazy. Keep existing
accounts, settings, history, commissioning and movement behavior unchanged.
Allow newer Node versions in package metadata, update the setup message/docs,
and prepare the pinned 0.4.56 owner updater with the established publication,
registry-download verification and stop/add/verify/start installation sequence.

Regression coverage includes current-runtime SQLite reads/writes, both constructor
exports, missing/invalid dependencies, saved-start recovery, simulated future
runtime labels, publication reconciliation and updater failure holds. CI covers
Node 22/24/26.13.0, Homebridge 2.0/2.4 on Node 24 plus 2.4 on Node 26.13.0, and
desktop/mobile flows on both Node 24 and 26.13.0. All 93 focused local checks pass
on Node 24.22.1, including the publisher and all 72 owner-updater installation
outcomes. Syntax, whitespace, demo freshness and release-note generation pass.
Local dependency downloads are unavailable, so full runtime and browser validation
will run in GitHub CI before promotion. Source, GitHub release, npm publication
and physical installation remain distinct gates.

## 2026-10-26 — 0.4.55 web admin navigation release preparation

Prepare 0.4.55 from PR #15 on fix/web-admin-navigation-20261026. The original
navigation commit 1451a37d46ce5374142a2ca5741af626472c52b8 passed all five
Coordinator checks, including desktop/mobile browser coverage, in run
40419515222. The release revision requires its own checks before promotion.

Version the changelog entry, align the npm release instructions, and add the
pinned 0.4.55 owner updater using the established publication and installation
flow. Extend the owner-updater checks to include its six installation outcomes.
The owner explicitly authorized GitHub release, npm publication and the local
Git update. npm publication and Homebridge installation are owner-run through
the supplied SSH block; neither has been executed in this workspace.

The public login-page navigation change remains the only runtime change.
No controller protocol, physical-device behavior or reverse-proxy settings change.
See developer/NAVIGATION_FIX_HANDOFF.md for the release checkpoint.

Local validation: all 576 tests pass, including the navigation regressions and
66 owner-updater installation outcomes. Bash syntax, staged whitespace, release
note generation, and all ten generated demo files pass. The npm package contains
125 tracked, allowlisted files with matching archive integrity. CI and publication
still require verification on the published release commit.

## 2026-10-26 — Web admin link navigation review candidate

Allow top-level GET navigation to the public HTML home page from same-site
and cross-site links. Keep exact Host/Origin validation and restrict this
exception to navigate/document requests for /. API reads, login submissions,
control writes, embedded requests, CSRF checks and session handling retain
their existing restrictions. No controller protocol or hardware behavior changed.

The new regression failed on the unchanged transport with 400/origin_rejected.
All 16 focused transport, asset and service integration tests pass with the fix;
JavaScript syntax and whitespace checks pass. Source is based on canonical
main 054f973de73b8f2d9220c158d38142a14931d5ed. CI, a versioned release, npm
publication and live installation remain separate steps. Package version is
unchanged and the changelog entry is Unreleased. The standalone application
and host configuration have not been modified.

## 2026-10-18 — 0.4.54 explicit relay modes and owner updater

Supersedes the automatic both-OFF fallback candidate below. The owner requested
Relays are momentary as a hardware checkbox, with a software pulse duration when
unchecked. Hardware mode retains command estimates; unchecked with positive
pulse retains software cleanup ownership; unchecked with zero preserves
maintained relay feedback (both OFF Unknown). Existing serialized settings and
approval hashes retain their meanings. Selecting hardware mode is explicit and
requires the normal setup review. No hardware commands occur on save or startup.

All 568 local tests passed, including all three state paths, early native release,
ambiguous acknowledgements, polling, faults, migration and owner-updater cases.
Syntax checks and release-note generation passed. Browser checks cover the new
checkbox, hidden duration, zero mode and saving/reloading; the local browser
executable is unavailable, so release CI must validate that flow before release.
The 0.4.54 owner updater follows the existing SSH-friendly npm approval and
verified stop/install/start sequence. No live installation has been performed.

## 2026-10-18 — Native inching bolt state, local candidate

The owner replaced the board with OEM firmware providing separate hardware
lock/unlock pulses and leaves software pulses disabled. The maintained-output
read path previously returned Unknown whenever both outputs released. It now
retains the last successful command (or observed active direction) in memory
and marks the both-OFF result estimated. Acknowledged ON can complete even if
hardware already released. Restart with both OFF remains Unknown; read errors,
conflicts, ambiguous writes and engine faults invalidate estimates. Maintained
direction reports, opposite-output release checks and software pulse ownership
remain supported. Configuration keys and commissioning hashes are unchanged.

The UI/schema now say Generate relay pulses in the plugin and distinguish
software timed OFF from hardware inching. The web Controller page marks native
inching estimates. Documentation and browser-test selectors match the new copy.

Validation: 56 focused driver/configuration/settling tests passed. The broader
561-test run passed 560 tests and identified the changed web asset checksum;
after updating its manifest, both asset tests passed. Syntax and diff checks
passed. Browser execution was attempted but blocked by the missing Playwright
Chromium executable. No live hardware was commanded. Changes are local only;
publication, npm release, installation and physical acceptance remain pending.

## 2026-10-16 — 0.4.53 grouped settling release verified

PR #14 is merged. The tested source and v0.4.53 tag both point to
a7ba3c1cc16106279be998693831661cd886918b. All five Coordinator checks passed
on the PR in run 38987380657 and on main in run 38987633772:
https://github.com/pponce/homebridge-gdoor-admin-controller/actions/runs/38987633772

Validation covers Node 22/24, actual Homebridge 2.0/2.4, and desktop/mobile UI.
Browser checks confirm the shared field and both overrides occupy one section,
with the shared field first and override cards side by side on desktop or stacked
on mobile. Inherited zero/fractional values, live notes, explicit zero overrides,
save/reload, disabled-bolt retention and the static demo passed. All 557 local
Node checks and 54 owner-updater installation outcomes also passed.

Publish GitHub release run 38987865282 and Deploy web demo run 38987633774
succeeded. Release assets and the tag were verified:
https://github.com/pponce/homebridge-gdoor-admin-controller/releases/tag/v0.4.53

The release contains the checked npm tarball, demo ZIP and source commit receipt.
The tarball is 2109448 bytes with SHA-256:
e0a934f7a66d547ccd84e02cd60e59b48c49b9793da4a5cb492e92010d75bfd2

The owner explicitly requested the local Git/GitHub release/npm update script.
The pinned launcher fetches v0.4.53 over SSH, verifies the full revision above,
and runs scripts/update-owner-0.4.53.sh. GitHub publication is complete; the
script synchronizes the local checkout, publishes npm with the established
SSH-friendly browser approval, verifies the registry artifact, then performs the
existing stop/add/check/start Homebridge update. npm publication and host
installation remain owner-run; no live services or hardware were operated here.

## 2026-10-16 — Grouped web Controller bolt settling, 0.4.53 candidate

The owner requests that shared settling and the opening/closing overrides be
shown together in the web Controller page, with explicit override checkboxes
and populated inherited values. The 0.4.52 source already contains the checkbox
semantics and null-to-shared fallback, but spreads the related fields apart.
The reported blank fields and older label are not independently reproduced on
the current source; no claim is made about the installed or loaded page version.

Controller defaults now contains one Bolt settling section: shared time first,
then two direction cards. Unchecked fields display the shared value and a live
Using shared settling note. Checked fields are editable and show Using override;
zero remains visible, and disabled bolt control is identified as unused. Other
controller timing fields follow separately. The existing shared/null/numeric
save semantics, per-device inheritance and movement behavior are unchanged.

Desktop/mobile browser checks cover grouping/order, responsive cards, shared
zero and fractional values, live summaries, explicit zero overrides, save/reload
and disabled-bolt retention. Current docs, static demo and owner updater are
synchronized. All 557 local Node checks pass, including 54 owner-updater outcomes.
Script syntax, demo freshness and release-note preparation also pass. Hosted
browser validation and release are pending under the existing publication
authorization; no host-service or hardware commands are run here.

## 2026-10-15 — 0.4.52 source and GitHub release verified

PR #13 is merged. The tested source and v0.4.52 tag both point to
739ea5a62174d87a00953b4c86e58551e38efa37. All five Coordinator checks passed
on the PR in run 38833072001 and on main in run 38833358756:
https://github.com/pponce/homebridge-gdoor-admin-controller/actions/runs/38833358756

Validation covers Node 22/24, actual Homebridge 2.0/2.4 and desktop/mobile
configuration and web-admin flows. Browser checks confirm new garages start
with both overrides unchecked, saved numeric/zero overrides remain checked,
checking enables the individual wait, unchecking inherits the shared value,
and saves/reloads preserve both choices. All 551 unit checks and 48 owner-updater
installation outcomes pass. Demo freshness and exact npm packaging also pass.

Publish GitHub release run 38833627595 and Deploy web demo run 38833358759
both succeeded. The published release is:
https://github.com/pponce/homebridge-gdoor-admin-controller/releases/tag/v0.4.52

The release contains the checked npm tarball, demo ZIP and source commit receipt.
The tarball is 2107621 bytes with SHA-256:
cac86ed5d86852ab452226ceb50dc7bdf26303fb15977399f50997d0cad4c690

The pinned launcher fetches v0.4.52 over SSH, verifies the full commit above,
and runs scripts/update-owner-0.4.52.sh. npm publication and installation remain
owner-run through the established verify/download/stop/add/check/start flow.
No live host services or hardware were operated here.

Both interfaces now use Override shared settling before opening/closing.
Unchecked uses Bolt extension/retraction settling (seconds); checked uses the
individual direction's value instead. Existing saved overrides are preserved.
The timing engine, pulse release ownership and stored null/numeric semantics
are unchanged.

## 2026-10-15 — Opt-in settling overrides, 0.4.52 candidate

The owner requests that unchecked opening/closing boxes use shared bolt
settling and checked boxes enable their individual overrides. Both settings
interfaces now use Override shared settling before opening/closing, explicitly
reference Bolt extension/retraction settling (seconds), and explain replacement
rather than addition. New garages leave both unchecked. Existing null/numeric
choices are preserved: saved numeric values, including zero, appear checked.
No timing engine, pulse handling, feedback or stored configuration format changes.

Browser checks cover new-garage defaults, saved numeric/zero overrides, switching
between shared and individual waits, shared field updates and persistence after
reload. The static demo, current documentation and owner updater are updated.
All 551 local Node checks pass, including 48 owner-updater installation outcomes.
Changed-script syntax, static demo freshness and release-note preparation pass.
Desktop/mobile browser checks require the hosted browser binaries. Hosted checks
and release publication are pending; the owner's earlier explicit publication
authorization remains in effect. No host or hardware commands are run.

## 2026-10-15 — 0.4.51 source and GitHub release verified

PR #12 is merged. The tested source and v0.4.51 tag both point to
8a2e5ac05386d042b5b712d792f022e3461aab05. All five Coordinator checks passed
on the PR in run 38755311163 and on main in run 38755886433:
https://github.com/pponce/homebridge-gdoor-admin-controller/actions/runs/38755886433

Validation covers Node 22/24, actual Homebridge 2.0/2.4, desktop/mobile
configuration and web-admin flows, static demo freshness and exact npm packaging.
The 42 owner-updater installation outcomes pass, including the six 0.4.51 cases.
The 16 cross-repository API checks also passed locally. New timing checks cover
independent pulse/settling deadlines, OFF ownership, direction changes, late
release faults, shutdown, feedback waits and persisted shared/override timing.

Release workflow 38756340208 succeeded; v0.4.51 includes the npm archive,
static-demo ZIP and source receipt:
https://github.com/pponce/homebridge-gdoor-admin-controller/releases/tag/v0.4.51
Demo deployment 38755886424 also succeeded. The single-block owner launcher is
syntax checked and pinned to the tested commit. It prints npm browser approval
URLs, verifies the registry download, then stops Homebridge, installs the pinned
version, checks the installed package and starts Homebridge.

npm publication and host installation remain owner-run; no live hardware or
host-service commands were sent here. The new overlap behavior has synthetic
coverage, not physical acceptance. Existing numeric retraction waits remain
explicit overrides: select Use shared settling before opening/closing to use
the shared extension/retraction setting for both directions.

## 2026-10-15 — Shared bolt settling and overlapping pulse, 0.4.51 candidate

The owner explicitly approved public publication on 2026-10-15 ("yes publish").
Proceed with the review branch, required hosted checks and verified release,
then provide the pinned owner updater. The earlier approval block below is
historical; npm authentication and host installation remain owner-run.

Owner update preparation: the owner subsequently requested their update script.
The 0.4.51 updater is prepared with the established SSH checkout, one npm
publication attempt, verified registry download, stop/add/verify/start sequence,
and new timing-setting guidance. Shell syntax and all 42 updater installation
outcomes pass. A runnable launcher still requires verified hosted CI and release.

The owner requests a 0.5- or 1-second momentary pulse without delaying garage
movement beyond the selected settling time. They explicitly retain ownership
until OFF is checked, prevent opposite output overlap, make retraction waits
overrides rather than extra delays, and keep position estimated. The shared
setting must apply to all bolt configurations, not only separate relays.

The engine now starts settling at successful command acknowledgement. It waits
for required feedback concurrently, then continues the garage sequence. A
momentary write remains owned in the background through OFF and verification;
the next bolt write drains that operation first. Busy state and durable intent
are retained through cleanup. Pulse faults are surfaced during travel and before
operation completion. Errors and shutdown cancel the remaining pulse wait and
attempt release; an unresolved OFF remains a durable fault even on shutdown.
No ON retry, automatic motor replay, or physical-position claim is introduced.

Both settings interfaces expose shared extension/retraction settling and
explicit opening/closing overrides. New garages inherit via null; existing
numeric waits, including zero, retain their meaning as overrides. Missing
legacy JSON waits retain their historical default and approval hash. Per-input
overrides still replace the resolved controller wait. Timing changes retain
setup approval and apply while idle without issuing hardware commands.

Deterministic concurrent-clock checks cover 0.1/0.5/1-second pulses against
0.3-second settling, delayed acknowledgement, direction reversal, late release
failure, ambiguous ON, lost closure, obstruction and graceful shutdown. Engine
checks cover relay and position feedback, delayed feedback without double waits,
maintained separate outputs and explicit overrides. Runtime checks cover shared
timing edits, persisted null/zero, approval retention and restart without writes.
Desktop/mobile browser assertions cover inheritance and explicit zero in both
settings interfaces. Local browser execution requires CI's browser binaries.
All 539 local Node checks and 16 cross-repository API checks pass. Static demo
freshness, release notes, changed-script syntax and the exact 0.4.51 npm package
also pass local validation. GitHub main matches this source baseline apart from
two existing documentation images absent from the local checkout; publication
preserves those images.

Candidate source is not a live installation or physical acceptance. No hardware
commands or host-service changes were made. Release remains subject to the five
Coordinator checks and the reviewed release workflow.

GitHub upload was blocked by automatic approval review, including after verifying
that the authenticated pponce account owns the existing public repository and
that its source baseline matches. The stated reason is missing explicit user
authorization to publish this payload to that public destination. No branch,
PR, release or npm publication was created. Hosted Homebridge/browser checks
remain pending that authorization; the completed change is committed locally.

## 2026-10-15 — 0.4.50 source and GitHub release verified

PR #11 is merged. Tested source and tag v0.4.50 point to
03506925bd544027b49355d8c6829b9cb84234b6. All five Coordinator checks passed
on the PR in run 38684273773 and on main in run 38684585990:
https://github.com/pponce/homebridge-gdoor-admin-controller/actions/runs/38684585990

Validation includes 518 Node tests on Node 22/24, exact npm packaging, actual
Homebridge 2.0/2.4 and the existing desktop/mobile configuration and web-admin
flows. New Homebridge checks retain enablement and garage/Lock AIDs across
0.2 → 0.1 → 0.2 pulse edits and restarts, and successfully operate both pulse
directions through HAP afterwards. Focused runtime checks verify actual chosen
software duration, disabled/unapproved configurations, mapping changes and
fault holds. Saving and restarting issue no hardware commands.

Release workflow 38684796916 succeeded. The verified tag includes the npm
archive, static-demo ZIP and source receipt:
https://github.com/pponce/homebridge-gdoor-admin-controller/releases/tag/v0.4.50
The owner launcher is syntax checked and pinned to that source. The updater
prints npm browser-authentication URLs, verifies publication/download first,
then stops Homebridge, adds the pinned plugin, verifies the installed version
and starts Homebridge. All 36 updater installation outcomes pass locally.

0.4.50 npm publication and host installation remain owner-run. No live hardware
or host-service commands were sent. The owner's successful 0.2-second bolt test
was on 0.4.49; no new physical acceptance is claimed. Existing approval carries
forward; an approval already removed by an earlier save still needs the existing
setup review once. Future pulse-only edits preserve that approval.

## 2026-10-15 — Pulse-length approval fix, 0.4.50 candidate

The owner installed 0.4.49 and reports successful lock/unlock through the combined
HomeKit tile at 0.2 seconds. Changing to 0.1 seconds invalidated setup approval;
returning to 0.2 did not restore it. The owner completed setup again and requests
that pulse tuning preserve approval, while relay selection and relay-mode
changes still require review. This reports only the owner's stated bolt test,
not acceptance of complete garage sequencing or any other pulse duration.

The full settings save compared the new pulseSeconds field as an actuation-policy
change. The narrowly scoped comparison now allows its validated value to change
only within an already approved separate, momentary bolt profile. All other
mapping/mode checks and the persisted approval hash format are unchanged.
Disabled choices, missing approvals and failed-operation holds are preserved.
The next saved profile uses the new duration; no check/save/startup operation
pulses hardware. Existing HomeKit tile identifiers are unchanged.

Two regression tests failed on the original code, confirming approval loss for
both enabled and deliberately disabled approved controllers. The fix passes
those cases and mapping/policy guards. All 518 local Node tests pass, including
36 owner-updater outcomes, new-duration execution, persisted enablement, disabled
choices, unapproved mappings and outstanding-fault holds. Actual Homebridge CI
now also checks the unchanged garage/Lock AIDs and successful HomeKit commands
after both pulse changes and restarts; its results are pending. The 0.4.50 owner updater retains SSH Git, printed npm browser
authentication URLs, verified publication/download before stopping, and
stop → pinned add → verify installed version → start. No live commands, npm
publication or owner installation of this candidate have occurred.

## 2026-10-15 — 0.4.48 source and GitHub release verified
## 2026-10-15 — 0.4.49 source and GitHub release verified

PR #10 is merged. Tested source and tag v0.4.49 point to
7a68fc8015ab11ef9fc07196119895b4bc4c1d1d. All five Coordinator checks passed
on the final PR in run 38681387412 and on main in run 38681696854:
https://github.com/pponce/homebridge-gdoor-admin-controller/actions/runs/38681696854

Coverage includes 508 Node tests on Node 22/24, exact npm packaging, actual
Homebridge 2.0/2.4, UI IPC, desktop Chromium/mobile WebKit configuration,
production web-admin flows and static demo checks. New Homebridge checks verify
one retained logical LockMechanism for both outputs, lock/unlock pulse sequences,
garage cycles and clean restart with Unknown bolt position and no actuation.
Browser checks verify selection of both endpoints, optional maintained operation,
0.2-second pulse default, required checked Lock tile, save/reload and return to
single-relay setup. Sixteen legacy cross-repository checks pass locally.

Release workflow 38681997399 succeeded and published the checked npm archive,
static-demo ZIP and source receipt:
https://github.com/pponce/homebridge-gdoor-admin-controller/releases/tag/v0.4.49
Demo deployment 38681696901 passed. The owner updater and single-block launcher
are syntax checked and pinned to the tested source. Thirty updater installation
outcomes pass. The updater prints npm browser-authentication URLs and verifies
publication/download before stop → pinned add → verify → start, leaving
Homebridge stopped on installation failure.

npm publication, host installation and physical acceptance remain owner-run.
No live hardware or host service command was sent. After installation, select
separate outputs under Devices → Bolt / Lock, choose the actual lock/unlock
endpoints and momentary mode, review/save and complete setup checks. The
0.2-second default needs verification on the owner's actual mechanism. Pulse
position remains an estimate; unobserved commands from other controls are not
physical feedback and no estimate is restored after restart.

## 2026-10-15 — Separate bolt outputs, 0.4.49 candidate

The owner requested a Devices → Bolt / Lock choice after the saved deCONZ
connection: single relay (existing behavior) or explicitly selected lock/unlock
outputs, maintained or momentary, with a 0.2-second default pulse. A subsequent
clarification requires Show a separate bolt Lock tile to be checked and
mandatory in separate mode. The two outputs stay behind one logical HomeKit
LockMechanism and one movement worker; the garage tile is unchanged.

Implementation pins and reserves both output identities, checks opposite OFF
before ON, releases momentary outputs even after an uncertain acknowledgement
or graceful cancellation, and retries only idempotent OFF cleanup. Momentary
feedback is a process-local command estimate, unknown after restart/read loss;
the next fresh door operation retracts before motor admission when needed.
Interrupted/faulted pair operations require explicit read-only recovery after
physical review. Existing single-output normalization/approval hashes are
unchanged. Setup/diagnostics remain read-only. Pulse-only estimates cannot
satisfy legacy maintenance that explicitly requires locked feedback.

The UI, schema, synthetic configuration, feedback/restart/parity/API docs,
web Controller explanation, static demo and 0.4.49 owner updater are prepared.
The updater retains SSH Git, manual npm browser URL authentication, artifact
checks before stop → pinned add → verify → start, and no restart on failure.
All 508 local Node tests pass, including 22 new driver/configuration/engine/
real-transport checks and 30 owner-updater installation outcomes. The legacy
administrator contract copy is synchronized in the isolated compatibility
fixture; all 16 cross-repository checks pass. The exact npm archive contains
122 tracked, allowlisted files and passes integrity checks. All five Coordinator
checks passed on candidate 1a02d35ef4dc951bc94c7930a62c1fb4f9fb57a0 in run
38681047701: Node 22/24, actual Homebridge 2.0/2.4 and desktop/mobile browser
flows including required one-tile setup and both pulse directions. The final
updater guidance now points to separate-relay setup instead of the preceding
door-only feature; its 30 installation outcomes pass locally. The final source
revision still requires those same five CI checks before release.
No live device commands, npm publication or host installation have occurred.

PR #9 is merged. Tested source and release tag v0.4.48 point to
b0d1911db1a428a0b1c1ce7b446a1026e3a749b0. All five Coordinator checks passed
on the PR in run 38677154705 and on main in run 38677396497:
https://github.com/pponce/homebridge-gdoor-admin-controller/actions/runs/38677396497

Checks cover the complete Node 22/24 unit/protocol/package suites, actual
Homebridge 2.0/2.4, custom configuration UI IPC, desktop/mobile configuration,
web administration, live controller timings and the static demo. Door-only
checks prove no disabled-bolt requests, successful HomeKit opening/closing,
read-only commissioning, preserved garage AID, restart with the bolt offline,
and explicit re-enablement without actuation. Homebridge recreates a removed
bolt tile after restart; it retains its plugin serial identity but can receive
a new numeric AID. The UI and README explain checking its room/automations.
The browser checks preserve saved mappings/timings and require setup review
on both mode changes. Initial new-test selector, request-field and bolt-AID
expectations were corrected before the final complete pass.

GitHub release workflow 38677648140 succeeded. Release:
https://github.com/pponce/homebridge-gdoor-admin-controller/releases/tag/v0.4.48
The archive, static-demo ZIP and source receipt are published; public demo
deployment 38677396517 passed. The owner updater and single-block interactive
launcher are syntax checked and pinned to the tested source. They use SSH Git,
print npm browser-authentication URLs and verify publication/download integrity
before stop → pinned add → verify installed package → start. The 24 installation
regressions include successful APT/UI output and failed-install holds.

npm publication, host installation and physical acceptance remain owner-run.
The agent has sent no live device or host-service commands. Bolt control remains
on until the owner secures the physical bolt retracted, saves the off setting,
checks connections and confirms setup. Saved bolt configuration is retained for
the replacement relay; its mapping/identity must be checked when re-enabling.

## 2026-10-15 — Optional bolt control and 0.4.48 owner updater

The owner authorized a per-garage **Bolt control enabled** switch for temporary
door-only operation while replacing a failed relay. It defaults on; existing
normalized profiles and approval hashes remain unchanged. Off preserves valid
bolt mapping/preferences and their exclusive resource ownership, permits no
bolt mapping for a new door-only garage, and does not construct/read/write the
bolt driver or require its key. Opening/closing, input routes, interruptions,
door feedback and all non-bolt protections remain active. Disabled status is
explicit, never fabricated unlocked feedback. Automatic bolting and bolt
commands/delays are unavailable. The Lock tile is removed while disabled;
the garage tile identity is unchanged. Switching either way requires setup
review. Re-enable checks the actual relay identity without moving it.

Configuration and web Controller interfaces explain the mode and retain inactive
bolt timings, including per-control overrides. The schema, scope/parity/API
documentation, changelog, asset manifest and static demo are synchronized.
Version 0.4.48 includes the owner's SSH/browser-authenticated npm updater with
registry integrity verification before stop → pinned add → verify → start.
Installation failure leaves Homebridge stopped. The updater does not change the
mode automatically: the owner must secure the physical bolt retracted, save the
option, check connections and confirm the physical setup.

Local validation: all 480 Node tests pass, including unavailable/missing bolt
hardware and credentials, mode transitions, retained mapping, read-only setup,
maintenance, restart/recovery, virtual-keypad routing, interruption behavior,
and 24 owner-updater installation outcomes. The legacy administrator contract
copy is synchronized in the isolated compatibility fixture; all 16 cross-repo
checks pass. Full Node 22/24, real Homebridge 2.0/2.4 and desktop/mobile browser
CI are the remaining source-release gates. No live device operation, npm
publication or host installation has been performed by the agent.

## 2026-10-11 — 0.4.47 GitHub release verified; owner update ready

The owner explicitly approved merging and releasing 0.4.47. PR #8 is merged
and the earlier automatic approval gate is resolved. Tested source and tag:
b7eb73be3a76a47a7f47845560c4eeb1eb4c1548.
All five main Coordinator checks jobs passed in
https://github.com/pponce/homebridge-gdoor-admin-controller/actions/runs/38207213270:
Node 22/24 unit/protocol/package checks, actual Homebridge 2.0/2.4, custom UI IPC,
desktop/mobile configuration, administration and Controller diagnostic/timing
flows, and the static demo. Checks confirm troubleshooting starts collapsed,
sits below all control settings, toggles without hardware commands and stays
expanded when status updates arrive.

GitHub release workflow 38207410197 succeeded and published
https://github.com/pponce/homebridge-gdoor-admin-controller/releases/tag/v0.4.47
with the npm archive, static-demo ZIP and source commit receipt. The release
target and tag both match the tested source. The public demo deployment passed.
The updater matches that source exactly; its single-block interactive launcher
is syntax checked and pinned to the full commit. It retains archive/registry
checks and stop → pinned add → verify installed package → start. All 18 owner
installation regressions passed, including APT output and failed-install holds.

npm publication, host installation and live acceptance remain owner-run. The
agent has not run npm publication or any live host-service/hardware command.
The owner should refresh the Controller page after the update to see the new
collapsed section below the settings. Configuration and HomeKit pairing remain
unchanged by this layout adjustment.

## 2026-10-11 — Collapsed Controller troubleshooting for 0.4.47

Move Troubleshooting below the complete Controller settings, including opener
lockout, controller defaults, device timing overrides and motor relay pulses.
A native details/summary disclosure starts collapsed, supports keyboard and
pointer toggling, and retains its expanded state during live status refreshes.
All diagnostic values/actions remain inside its body. Timing edits and the
empty-garage setup message keep their existing behavior.

The static demo and asset manifest are synchronized. Existing desktop/mobile
browser checks now open the disclosure before diagnostic actions and verify
its default state, placement, toggling without hardware commands, and retained
expansion after refreshed feedback. Asset checks and all 18 owner-install
regressions pass. Syntax, release notes and whitespace checks pass. Version
0.4.47 and its pinned owner updater are prepared after the owner requested the
update script. All five Coordinator checks jobs passed on
b7eb73be3a76a47a7f47845560c4eeb1eb4c1548 in
https://github.com/pponce/homebridge-gdoor-admin-controller/actions/runs/38202790624:
complete Node 22/24, actual Homebridge 2.0/2.4, and desktop/mobile configuration,
web administration, Controller diagnostics/settings and demo checks. PR #8 is
ready with the full implementation and updater.

Automatic approval review rejected advancing main because this would trigger
the 0.4.47 release workflow and the update-script request was not interpreted
as explicit authorization to merge/publish this version. Main is unchanged at
a6bb4a0b014aa737edc349d62fd931eb04e68863. Merge/release approval is the remaining
gate before the runnable pinned update command is provided. No npm or host
installation has been performed by this agent.

## 2026-10-11 — 0.4.46 GitHub release verified; owner update ready

The owner explicitly approved merging and releasing 0.4.46. PR #7 is merged;
the earlier automatic approval gate is resolved. Release source and tag:
1d73ec2342154ca337ca0eacb9d2611f929bdb6a.
All five main Coordinator checks jobs passed in
https://github.com/pponce/homebridge-gdoor-admin-controller/actions/runs/38200544971:
Node 22/24 unit/protocol/package checks, actual Homebridge 2.0/2.4, custom UI IPC,
desktop/mobile configuration, production web-admin and settings flows, and the
static demo. The GitHub release workflow 38200738114 succeeded and published
https://github.com/pponce/homebridge-gdoor-admin-controller/releases/tag/v0.4.46
with the checked npm archive, static demo ZIP and source commit receipt.
The release tag and target both match the tested source. The public demo deploy
also passed. The bundled web keypad is automatic; zero-garage administration
shows Controller setup instructions, and multiple garages have a target picker.

The owner updater matches the released source exactly. Its copy/paste launcher
uses SSH Git, the full tested SHA and an interactive terminal. Syntax checks and
all 12 installation verification regressions passed, including actual APT npm
output and failure holds. It verifies source/archive/registry before stopping
Homebridge, then runs stop → pinned add → verify the managed installed package
→ start. A failed or unconfirmed add leaves Homebridge stopped. Configuration,
commissioning approval and HomeKit pairing are retained.

npm publication and installation have not been performed by this agent. The
owner runs the prepared updater and completes npm browser authentication as
needed. Live acceptance of this web-keypad behavior and the newly mounted open
sensor remains to be reported by the owner. No live hardware or host-service
command has been sent from this development environment.

## 2026-10-11 — Web-only virtual keypad and zero-garage administration

Removed the virtual-keypad alarm selector and manual setup panel from garage
Controls. Enabled/configured web administration derives its registered deCONZ
connection and selected alarm directly. A sole garage is selected automatically;
multiple garages require a web-keypad target. The target is captured per request,
and changing it clears pending digits/queued requests. With no garage the keypad
can operate the deCONZ alarm without requesting garage movement. The Controller
menu remains available and shows Homebridge garage setup instructions, no timing
or action controls, and an explicit reload after setup.

Web-only startup already accepts an explicitly configured platform with zero
garages; new tests verify platform/runtime and web manager support. Legacy saved
keypad mappings remain intact for the scoped v1 integration and are no longer
required by the bundled web keypad. No profile migration resets commissioning.
The receipt snapshots a saved connection reference, never PIN/key values. The
existing outcome, disarmed-state verification, freshness, epoch, primary opener,
single worker and no-retry rules remain. No startup/discovery/config actuation.

Production loopback tests verify valid-PIN opening and rejected-PIN closing/
bolting with profile.keypad null. Zero/one/multiple target, stale/missing target,
malformed request, deduplication, authorization and disabled-mode tests pass.
All five Coordinator checks jobs passed on
cfdd79682aa84a3ba68594d8819d9444ba01bba7 in
https://github.com/pponce/homebridge-gdoor-admin-controller/actions/runs/38199800287:
complete Node 22/24 unit/protocol/package checks, actual Homebridge 2.0/2.4,
custom UI IPC, desktop/mobile configuration, production web-admin flows,
settings and the static demo. Browser cases verify Controls removal, the empty
Controller instructions, automatic/explicit garage targets and cleared entry.
Demo regeneration/freshness, release notes, JavaScript syntax and whitespace
checks pass. Legacy cross-repository integration: 14 passed; the two already
stale contract-copy tests fail.

PR #7 contains this change. Version 0.4.46 and its pinned owner updater are
prepared after the owner requested an update script. All 12 installation checks
pass for 0.4.45/0.4.46, including actual APT output and failure holds. The updater
retains source/archive/registry verification, one publication attempt, and the
stop → pinned add → verify installed package → start sequence. GitHub release
publication follows successful checks on main. npm authentication/publication,
host installation and physical acceptance remain owner-run; no live hardware
or host-service command has been sent from this development environment.

Automatic approval review rejected advancing main to the prepared 0.4.46 source
1d73ec2342154ca337ca0eacb9d2611f929bdb6a, because it would trigger the release
workflow and the current authorization was interpreted as covering the draft
PR and update script only. Main remains at e7312552682f00625f23ac2b4fae9b6d3c8d72af.
The tested source and updater remain on PR #7. Explicit approval to merge/release
0.4.46 is the remaining gate before providing the runnable pinned update block.

## 2026-10-11 — Correct APT owner-install verification

The owner confirmed npm publication of 0.4.45, registry archive verification and
download/source integrity agreement. Their APT hb-service add printed changed
1 package, then the new console-message assertion left Homebridge stopped.
The owner subsequently started Homebridge manually. Running plugin state and
physical sensor acceptance are not yet independently checked.

The check incorrectly assumed the config-ui-x TypeScript helper's Installed
message. The actual APT hb-service shim executes npm with --prefix
/var/lib/homebridge and prints normal npm output instead:
https://github.com/homebridge/homebridge-apt-pkg/blob/4202618525a24585ac38e1ce17657618aca16ad0/deb/opt/homebridge/hb-service-shim.

Correct the updater to read the managed package.json name/version under
/var/lib/homebridge/node_modules, with an explicit OWNER_HOMEBRIDGE_PLUGIN_PATH
override for another managed plugin location. It no longer requires success
wording. Nonzero add exits, an explicit helper installation failure, missing
metadata or a wrong installed version still prevent restart. Six focused shell
regressions pass, including the exact APT output, colored helper output, stale
version despite a success message, missing package and both failure forms.
No privileged or hardware command runs in these fixtures. Syntax and whitespace
checks pass. This is source maintenance for installer scripts/tests; no npm
version or runtime change is needed. The original single-block command pins
the original release source and should not be rerun to apply this script fix.
No further install or restart is needed merely to replace that false check.

## 2026-10-11 — 0.4.45 GitHub release and owner installer ready

PR #6 is merged. Approved source b9300290965a3725c4e497dfa7c9ef9f437182bb
passed all five main Coordinator checks jobs in
https://github.com/pponce/homebridge-gdoor-admin-controller/actions/runs/38188398702:
Node 22/24 unit/protocol/package checks, Homebridge 2.0/2.4 integration, custom UI
IPC, desktop/mobile setup, production web-admin flows and the static demo.
The four install confirmation regression cases are included in the Node suites.

GitHub v0.4.45 was published from that exact source in
https://github.com/pponce/homebridge-gdoor-admin-controller/actions/runs/38188557345,
with the reviewed npm tarball, static demo and source receipt:
https://github.com/pponce/homebridge-gdoor-admin-controller/releases/tag/v0.4.45.
Release target and receipt SHA-256 agree with the pinned source. Tarball SHA-256:
49f4d8da775ed97b336d708f5d82e1b2491be170a64fa2e387ecd7730bd5e006.

The supplied single-block owner command fetches SSH main and checks out that
exact revision before running update-owner-0.4.45.sh. Its shell syntax passed.
The existing npm publisher verifies the saved artifact and registry download
before stop -> confirmed add -> start. Current configuration and pairing are
retained; second-sensor selection is configured after placement under Devices
and Behavior, then approved through the existing setup review. npm publication,
Mint installation and physical acceptance are not yet confirmed. This following
documentation-only receipt does not change the pinned release package.

## 2026-10-11 — 0.4.45 release approval and install confirmation

The owner explicitly approved merging PR #6 and releasing 0.4.45 after automatic
review rejected the earlier main promotion. Prepare the approved main/release
path without further confirmation. npm publication and installation remain
owner-run through the pinned updater on the authenticated Mint host.

Upstream hb-service npmPluginManagement can log installation failure and return
zero. The 0.4.45 updater now captures its output privately and requires the exact
Installed package@version acknowledgement before starting Homebridge. A failure
with zero/nonzero exit or an unconfirmed result leaves Homebridge stopped.
Four focused shell regression checks pass, including ANSI-colored success;
no privileged or hardware command was used in those fixtures. Updater syntax
and whitespace checks pass. Runtime and sensor configuration source is unchanged.
The final approved source promotion, main CI and GitHub release are pending.

## 2026-10-11 — 0.4.45 owner update preparation

Release source 98e733bd45844ac897d260c5e88ed8c21dc8a9c0 passed all five
Coordinator checks jobs in
https://github.com/pponce/homebridge-gdoor-admin-controller/actions/runs/38187336173,
including both Node versions, both Homebridge versions and desktop/mobile UI.
Local exact package validation passed for 119 tracked files; updater syntax and
release notes passed. The following documentation-only receipt does not change
the source pinned for publication/installation.

Main promotion was rejected by automatic approval review: an install-script
request did not authorize merging/releasing. Main remains at 0.4.44; no GitHub
or npm 0.4.45 release, or installed-host change, was made. The prepared updater
requires main to contain its reviewed commit, so it is not yet runnable through
the normal release path. Upstream hb-service accepts registry plugin name/version
arguments rather than local tarball paths. Explicit merge/release approval is
needed to complete that path; no alternative promotion/publication was attempted.

At the owner's request, prepared the installable 0.4.45 release from the validated
sensor feature in draft PR #6. Only version metadata, dated changelog, installation
references and an owner updater change; runtime source is unchanged. The updater
retains SSH Git and a pinned reviewed source revision, preserves local changes,
uses the existing npm browser authentication/publication flow, and verifies the
downloaded artifact before stopping Homebridge. Installation remains explicit
stop -> add homebridge-gdoor-admin-controller@0.4.45 -> start; an add failure leaves
Homebridge stopped. It does not edit sensor selections or actuate the garage.
Sensor placement and the existing setup review are completed after installation.

Local updater syntax, demo freshness, release notes and whitespace checks pass.
The release revision's full CI passed; main promotion and GitHub release await approval.
npm publication and installation will run on the owner's authenticated Mint host.

## 2026-10-11 — Selectable position sensor devices (development)

Final source validation: all five Coordinator checks jobs passed on
20ad659bbcb92b3f81d8326eacc4a598ad393544 in
https://github.com/pponce/homebridge-gdoor-admin-controller/actions/runs/38174639623:
Node 22/24 unit, protocol, demo/release/package checks; actual Homebridge
2.0.0/2.4.0 integration; custom UI IPC; desktop Chromium/mobile WebKit sensor
setup and saved selection; production web-admin flows and the static demo.
This following documentation-only receipt does not change validated source.
Release, owner installation and physical acceptance remain outstanding.

Extended draft PR #6 with per-garage sensors devices and independent closed/open
confirmation choices. Devices automatically derives Tailwind closed feedback and
the configured extra open input, plus ratgdo endpoint feedback. Named external
Homebridge ContactSensor services can be added, with endpoint-active polarity.
This uses the existing bridge connection and supported HAP reads; accessories
paired only to Apple Home are not accessible. ContactSensorState (6A), StatusFault
(77) and StatusActive (75) formats were checked against upstream HAP-NodeJS
CharacteristicDefinitions.ts. No native pairing or additional hardware owner is
created for the derived entries.

Behavior selects opener feedback or a configured contact independently for each
endpoint. Adding a Tailwind extra input defaults open confirmation to that input;
the user may select another contact or timed opening while retaining it. An
external selection survives removal of an unused Tailwind extra input. Only
selected contacts are instantiated/read and require credentials; unused extra
Tailwind readings are ignored. Native opener obstruction/disabled/lockout rules
remain. Selected invalid/unavailable readings hold control; conflicting endpoints
fault. Runtime and commissioning probes share the same compositor. Stable closed
confirmation governs bolting, and open sensor arrival governs all motor routes,
relay reversal, restart and observation without timer fallback. Contact reads
cannot independently establish upstream physical reading age.

Old profile shapes/hashes are preserved. Sensor hardware, polarity, mode and
selection changes require setup review; sensor names alone retain valid approval.
Config schema, README, changelog and additive v1 configuration/error descriptions
are updated. Local full suite: 443 checks passed. Focused production runtime and
selection checks: 26 passed. Demo freshness, release-note generation, JavaScript
syntax and whitespace checks passed. Cross-repository legacy client checks:
14 protocol/integration tests passed, two contract-copy tests failed as already
documented below; the retired standalone app is not updated for these additive
sensor settings. Desktop Chromium/mobile WebKit tests cover derived entries,
default selections, timed override, contact discovery/polarity, source selection,
duplicate endpoint exclusion and saved choices. Remote CI validation passed.
No npm release, installed Homebridge change or physical garage command was made.

## 2026-10-11 — Initial optional Tailwind fully-open sensor (development)

Final source validation: all five Coordinator checks jobs passed on
2af5234a65c7dc52f8f80cfab12d854d41dab4f8 in
https://github.com/pponce/homebridge-gdoor-admin-controller/actions/runs/38171726685:
Node 22/24 unit and protocol tests, demo/release/package checks, actual Homebridge
2.0.0/2.4.0 integration, custom UI IPC, desktop Chromium/mobile WebKit setup,
production web-admin flows and the static demo. Draft PR:
https://github.com/pponce/homebridge-gdoor-admin-controller/pull/6.
The following documentation-only receipt does not alter the validated source.
Release, owner installation and physical acceptance remain outstanding.

Added optional door.openSensorDoorIndex, selected by a checkbox and spare-input
picker under Garage doors → Devices → Garage Door opener. Enabling it selects
sensor feedback for both endpoints; Behavior shows the Tailwind open-sensor
selection. Primary and extra inputs must differ, fit the shared connection's
door count and have exclusive ownership across configured garages. Disabling
the extra sensor returns opening to timed mode and retains the stored timings.
Changing the mapping requires the existing setup review.

Both rows are read from the same Tailwind dev_st response. The spare input's
close means its magnet is engaged at fully open. Its disabled/lockup flags are
accepted without blocking the primary door, matching the owner's sensor-only
test. Primary flags still apply. No motor command addresses the sensor-only
input. Invalid/missing extra readings and simultaneous endpoint engagement
produce fixed faults; neither condition falls back to time estimates.

Parity: primary opener, physical relay and keypad routes retain their existing
authorization and bolt rules. Timed single-sensor behavior is unchanged.
Two-sensor opening and closing-to-opening relay reversals now await endpoint
feedback rather than openingMs, per-input overrides or interruption margin.
Partial stops retain ownership and do not claim measured stationary position.
Restart/idle observations use current sensors without commands; departure from
fully open returns to unknown position until another endpoint is confirmed.
Closed stability and explicit closed feedback remain the basis for bolting.
UI help marks opening estimates as unused. No API endpoint or response field
was added; probe evidence/error values and configuration are documented in
api-v1.md. The bundled administrator consumes the new state through its existing
contract. The retired standalone Python administrator is unchanged; its strict
probe validator does not accept the new evidence, so configure this option
through Homebridge and use the bundled web administrator.

Validation: 15 focused Tailwind/engine/configuration/commissioning tests pass,
covering disabled extra control, invalid and conflicting readings, primary-only
writes, estimate bypass, timeouts, reversal, stop/close stability, endpoint
interruption races and restart/external observation. The full Node suite ran
426 checks: 423 initially passed; three asset-dependent checks passed on rerun
after restoring the unchanged PNGs omitted from the source snapshot and updating
the changed controller.js asset hash. Two subsequent sensor cases and related
configuration/timing/maintenance checks pass (34 focused checks). JS syntax and
git diff whitespace checks pass.

Added desktop Chromium/mobile WebKit coverage for checkbox, input selection,
Behavior linkage, saved configuration and return to timed mode. Local browser
execution is blocked: no browser is installed and its CDN download returns 403.
Remote CI/browser validation and physical installation acceptance remain.
No npm publication, Homebridge installation, hardware command or live setting
change was performed.

First remote CI passed all Node unit/protocol checks on both Node 22 and 24,
and the custom UI IPC check. Its freshness gate required regenerating
web/demo/controller.js. The new browser check used Playwright's isDisabled
against an option element; changed this to inspect option.disabled, consistent
with the existing option tests. Rebuilt demo and release-note checks pass locally.
Legacy cross-repository checks: 14 integration cases pass; two duplicated
contract-copy checks fail. The legacy snapshot's contract already differs from
the unchanged 0.4.44 main source; that older client is outside this feature's
supported configuration UI. No standalone application source was changed.

Follow-up: normal primary-route closing now also recognizes a return to the
fully-open sensor after departure as close_reversed. It tolerates the initial
open sensor engagement while closing begins, then faults without another motor
command or bolt extension if the door comes back. The dedicated regression and
all engine tests pass (46 checks). This matches the endpoint handling already
used by the two-sensor interruption loop. The first remote run also passed
actual Homebridge 2.0.0 and 2.4.0 smoke checks; the next run passed Node 22/24,
demo freshness, release notes and exact npm package checks.

## 0.4.44 preserve setup approval for optional permission fields

Reproduced the 0.4.43 Homebridge review/apply regression with the production
runtime and loopback Tailwind/deCONZ fixtures: first adding optional lockout
permissions put fields in different object positions in the allowed-change
candidate and normalized configuration. JSON-based comparison dropped approval,
while leaving the saved Enabled setting true. Device observation then stopped.

Compare candidate/profile values with isDeepStrictEqual, retaining the existing
durable hash format and approved-change allowlist. Regression coverage exercises
absent/false permissions, review/apply, restart, disabled controllers, missing
approvals and changed door mapping, and verifies no hardware writes. Tests for
first adding permissions and preserving disabled approval failed before the fix.
Already missing approvals require the existing explicit setup-review flow;
no automatic restoration or movement is added. All 414 local tests pass, including
41 focused runtime/configuration/save tests. Static demo freshness, release-note
generation and updater shell syntax also pass. Repository CI and source publication
are in progress; no npm publication or live installation is claimed.

## 0.4.43 lockout permissions and experimental ratgdo

Implemented independent Boolean lockout permissions on pulse motor devices and
physical button/keypad bindings. Both gates are required at command admission
and fault recovery. Missing permissions default off on new and existing profiles;
explicit choices, other settings, enablement and matching commissioning hashes
survive normalization/restart. An early candidate's automatic legacy opt-in was
removed before release: saved profiles cannot distinguish users upgrading from
0.4.42 from those skipping it. The 0.4.42 implicit exception therefore now requires
explicit opt-in at both levels. Web Controller
idle-only saves update the existing engine/router without commands or fault/
manual-override resets. Homebridge Devices/Controls expose the same choices.

Added experimental, physically untested homekit-ratgdo local HTTP adapter with
MAC-pinned status, explicit endpoint/direction/obstruction mapping, optional
Digest MD5/qop=auth challenge before a single form POST, bounded transport and no
redirects/retries. Remote-disable is a separate conservative hold, not Tailwind
lockout or bolt position. Unknown/stopped positions cannot begin primary motor
commands. No restart, native pairing, ESPHome or MQTT support is advertised.
Detailed scope/API references are in ratgdo.md and upgrade rules in
garage-recovery.md. Existing primary routes and pulse safeguards are retained.

Local initial regression run: 361 tests passed; seven could not complete because
this reconstructed checkout lacks three binary icons and the Temporal runtime
dependency. Focused new adapter/permission tests and desktop/mobile CI checks
are being completed before source approval. No npm publication, installation,
Tailwind sensor test or live garage command has been performed.

## PIN update button confirmation

Removed the redundant PIN confirmation checkbox at the owner's request. Clicking Update PIN authorizes submission; other integration preparation checks still apply. Version 0.4.39. The owner confirmed 0.4.38 worked on the live host. CI 37889363684 passed desktop Chromium and mobile WebKit PIN update/recovery checks on source `dcd5cba06961d0fd6aa2b268a49524757d826a41`. Node 22/24 checks passed; combined Homebridge 2.0/2.4 checks passed. Source publication does not mean npm publication or host installation.

## Homebridge PIN authorization and user form

Web-admin administrators authorize new PIN API updates; Homebridge UI credentials are requested only for optional log clearing. Legacy offline recovery still requires Homebridge authorization. Live scoped API readback checks gateway/accessory identity and readiness without authenticated UI process inspection. Preflight errors retain a safe reason/kind and explicitly report no PIN write. The current Homebridge user keeps implicit selection with its redundant checkbox hidden and clear blank-PIN guidance. Local validation: 44 focused combined tests and all 154 standalone tests passed; both demos rebuilt and combined browser syntax checked. CI 37888654723 passed on exact source `8dc390539e97c44b68820da64900f10620299709`, including desktop Chromium and mobile WebKit read/write/recovery. Combined Homebridge 2.0/2.4 integration and package checks passed; GitHub release v0.4.38 is available. Source/release publication is not npm publication or live installation.

# Developer status and validation history

## 2026-10-09 — Official Homebridge PIN API and optional log clearing

New updates use the maintainer's Configuration API and installed ui discovery command. The owner explicitly accepts upstream PIN logging and normal deferred persistence; no routine restart or saved accessory-file edit is made. Source fingerprints remain only for already-pending legacy offline operations. Preserve identity, mapping, grant, auth, private storage, single gateway write and recovery checks. Small private PIN recovery data replaces full-cache snapshots for new updates. Live API readback establishes runtime application, not a disk flush.

The review window offers an unchecked option to clear the entire current Homebridge log after all transaction participants complete. Use the administrator log/truncate API with a JSON body; record deletion intent once and keep failures separate from PIN completion. Never automatically repeat deletion or uncertain PIN writes. Archived/downloaded/externally collected logs are unaffected.

All 66 focused checks pass locally. All five jobs pass in [CI run 37886323001](https://github.com/pponce/homebridge-gdoor-admin-controller/actions/runs/37886323001) on `8817ba15b6fa7eceeed03e74d682224ef0022e67`: full Node 22/24 regression and exact package checks, actual Homebridge 2.0/2.4 integration, custom UI IPC and Chromium desktop/WebKit mobile configuration and production admin workflows. Browser coverage verifies unchecked log opt-in, cancellation before a PIN write, saved-update recovery without service stop/start or repeated gateway write, and cleanup failure displayed after completed PIN success. The first run caught a missing release-note date; the date and changelog CI trigger were corrected before this passing run. The 0.4.37 updater pins this tested source. No npm publication, host installation or hardware acceptance is claimed.


## 2026-10-09 — Source-based Homebridge PIN compatibility

Remove exact installed package-version equality as requested. Package names and every previously reviewed source fingerprint still must match. The manifest labels the originating releases as reviewed_version, informational provenance only. All cache schema/identity/mapping/PIN checks, stopped-process checks, backup, compare-and-replace and restart/recovery checks remain. New regression coverage accepts version-only changes while rejecting wrong package identity, modified source under either version, and missing source.

The private backup retains before/after Homebridge accessory-file data in one overwritten file. It is not a deCONZ credential backup or an automatic cross-system rollback. Recovery verifies or completes the saved operation without replaying the gateway PIN write.

All 52 focused host, client, maintenance and transaction tests pass locally. All five jobs pass in [CI run 37884218527](https://github.com/pponce/homebridge-gdoor-admin-controller/actions/runs/37884218527) for `4ca803a096dd26eb79b661b94b8d03cacfa304b9`: Node 22/24 regression and package checks, Homebridge 2.0/2.4 integration, and desktop/mobile configuration and production web-admin workflows. The 0.4.36 owner updater pins this verified source and verifies npm availability before stopping Homebridge. No npm publication, installation or live host changes are claimed.

## 2026-10-09 — 0.4.35 post-restart device API readiness

The owner reported a verified saved outcome with an unexpected error in Homebridge resume. Inspection found that child running status was followed by a single inventory GET; transport failures were collapsed into a generic diagnostic. This is a plausible startup race, not confirmed as the host incident root cause. Add a bounded read-only retry for inventory transport unavailability and HTTP 502/503/504. Re-read the cache port and child process on each attempt; reject changed processes, malformed replies or mapping mismatches immediately. Preserve all PIN, gateway, source and completion verification. Add fixed inventory errors and allowlist existing gateway transport diagnostics.

All 44 focused host, maintenance and transaction tests pass locally, including delayed availability, deadline, subsequent recovery, unchanged cache and single stop/start, malformed responses and changed process. Full release CI remains the install gate.

## 2026-10-09 — 0.4.34 user editor layout

Move the Homebridge checkbox beneath gateway enabled and make PIN guidance conditional above the PIN fields. Preserve eligibility, binding and maintenance behavior. Existing Chromium/WebKit write-flow coverage now checks placement and both guidance states. JavaScript syntax and generated demo consistency checked locally; complete-tree CI validates browser flows before installation. Includes 0.4.33 maintenance diagnostics for the next owner test.

## 2026-10-08 — 0.4.33 maintenance failure attribution

The owner successfully recovered and completed the PIN change after a verified-outcome maintenance_step_failed. The original precise failure cannot be reconstructed from that generic record. Add allowlisted participant/phase/reason/category diagnostics at awaited transaction boundaries, retained in the durable transaction and rendered by the Homebridge flow. Source location is limited to fixed first-party filenames and numeric line/column; never return raw stack traces or host paths. Unexpected exception messages and filesystem paths remain excluded. Leave authentication lifetime, restart semantics, verification gates and PIN writes unchanged so the next owner test isolates the failure.

Focused persistence/privacy tests pass. Browser coverage injects a post-restart TypeError, verifies visible phase/category without private error text, then completes recovery without repeating the PIN write. Complete-tree CI is required before install.


## 2026-10-08 — 0.4.32 early-interruption recovery

Handle an existing stop_requested lease with write_attempted=false without constructing a PIN backup or writing either PIN store. After explicit Homebridge authorization, inspect the gateway revision, child identity, mapped cache and settled process state; start only a stopped child, then verify the running service and mapped alarms. Journal the restore intent before starting. A lost start reply is resolved by readback, never an automatic resend. A subsequent explicit recovery can retry only after fresh stopped-state evidence. Preserve the prior binding. Missing/unconfirmed/attempted gateway writes cannot enter this branch. Participant completion now precedes the transaction's complete marker, preventing a hidden hold after a late completion failure. Readiness checks only involve participants actually reached by pause.

Fix a concrete transport defect: JSON Content-Type was sent with an empty PUT body. Homebridge UI's Fastify JSON parser rejects an empty JSON body; send {}. The historic failure was not retained, so this remains a plausible live cause rather than a confirmed host diagnosis. Reference: homebridge/homebridge-config-ui-x src/modules/child-bridges/child-bridges.service.ts and fastify/fastify lib/content-type-parser.js. Preserve future failures as allowlisted codes only. Probe plugin-owned private storage before stopping the child bridge. No automatic hardware commands, PIN retries, state-file deletion or other-plugin source changes.

Validation: focused host/client/transaction/recovery checks and desktop/mobile cancellation-then-new-setup coverage prepared. Complete-tree CI remains the release gate.


## 2026-10-08 — 0.4.31 recovery diagnostics

Expose fixed, allowlisted recovery check reasons without changing recovery eligibility, replay behavior or durable transaction schema. A blocked review replaces the login form with the failed check. Pending Save opens recovery directly; Continue/Refresh status labels are distinct. Existing journals remain intact. All 21 focused recovery checks and 16 cross-repository checks passed locally. Full local tests were blocked by missing runtime dependencies and binary image assets in this text-only checkout; complete-tree CI is the release gate.

## 2026-10-08 — 0.4.30 Homebridge result correlation

The owner remains on 0.4.28 and sees no saved Homebridge user after the setup dialog reports an unrelated completed operation. Retain the original request error and remember the operation present before submission, refusing to interpret that older record as the new result. Status checks remain read-only; no PIN or restart is replayed. Underlying live failure remains unconfirmed.

## 2026-10-08 — 0.4.29 Homebridge setup instructions

The owner confirmed the Homebridge-user checkbox is now selectable with 0.4.28. Clarified where to enter and repeat the existing PIN, how to retain the code from a previous installation, and when a separate name/access save is needed. Removed the ambiguous blank-PIN label and save-flow narration. No synchronization, restart confirmation, permission, or controller logic changed. Regenerated the static demo and updated its source asset hash.

## 2026-10-08 — 0.4.28 release preparation

Rewrote the README for plugin users with installation, first setup, explicit custom deCONZ / pending PR #8661 requirements, separate child bridges, and tested Xfinity model. Archived the previous README and publication narrative under docs/developer. Added a packaged changelog, matching GitHub release workflow, and a static demo generated from the actual web UI with fictional data, a local controller timing simulator, no live mode, and connect-src none. The compact Garage Door selector is included.

The reported Homebridge-user selection error is a file-readiness failure, not an Owner-grant failure. Added allowlisted prerequisite file/reason diagnostics without exposing absolute paths. The owner then identified a normal homebridge:homebridge 664 package.json; the source-file policy now accepts writes by the Homebridge service group while retaining owner, world-write, version/hash and private configuration/cache protections. Eight focused host tests pass locally. The owner found homebridge-deconz/package.json owned by homebridge with mode 664, a definite group-write policy blocker; the configuration file is 644. A targeted 644 correction was explained, but successful PIN synchronization remains unconfirmed. Publication and full CI are pending. npm access in this workspace returns HTTP 403; no npm publication or live-host change has occurred.

## 2026-10-08 — Compact Garage Door selector

Renamed the web Controller page selector label from Garage to Garage Door and constrained its field to 20rem (320px at the default root font size), with max-width:100% for narrow layouts. The CSS is scoped to that selector; controller selection, live timing saves and recovery behavior are unchanged. JavaScript syntax and the two updated web-asset fingerprints were checked locally. Existing browser CI will cover the page flows; no local browser rendering is claimed. Source change only; npm publication and owner installation remain separate.

## 2026-10-08 — Xfinity manual scans

Added both supplied Quick Start Guide scans as repository JPEG images and embedded them in docs/xfinity-keypad.md with full-size links and descriptive alt text. Visually checked both rendered pages for legibility and complete content. The manual identifies the light as a status LED/proximity sensor, including proximity wake, so corrected the earlier dedicated-entry-indicator wording while retaining the observed typing behavior and explicitly unproven accepted-entry reset hypothesis. Checked image dimensions, binary blob hashes and relative links. Added only these two JPEG paths to the release checker's package allowlist. A temporary local checkout passed the package checker and archive-integrity check, and both packed images matched their source bytes. Documentation, images and the release allowlist only; no runtime, package version or installed-host change.

## 2026-10-08 — Xfinity keypad observations

Added docs/xfinity-keypad.md and a README link at the owner's request. Consolidates the earlier entry-light/wrong-code observations, source-backed lockout and duplicate handling, and the latest 0.4.27 physical test with five distinct outcomes and no separate event attributable to the extra digit after acceptance. Labels the possible success-dependent entry reset as unproven, preserves uncertainty about the second incorrect entry's physical effect and the original six-failure lockout, and corrects the copied-activity timestamp interpretation. Includes sanitized relative timings and source provenance only. Documentation reviewed against the supplied capture and existing implementation; links checked locally. No runtime, protection policy, package version or installed-host changes.

## 2026-10-08 — README disclaimer

Added the owner's requested plain-language disclaimer at the bottom of the README: personal use, testing every configured function and retesting after changes, possible software bugs, and as-is use with user responsibility. Documentation only; reviewed the appended wording and location. No runtime, package version, installation or device operation changed. The reported keypad open/stop/close/next-open issue remains under investigation.

# 0.4.27: separate Enabled from health and recovery

Implemented at the owner's request: Enabled is a durable user choice; configuration approval, active faults and command readiness are separate. Schema 1 approval migrates to the new schema 2 enablement map. Disable retains completed setup. Runtime faults, storage holds, unavailable dependencies, restart, maintenance and timing edits retain the saved choice. A changed device mapping/control policy or credential replacement requests setup review separately. Names and validated timing fields in the full configuration editor retain approval, as the web timing editor already does.

Startup now reads fresh physical state even after a recorded fault, archives the old reason/time, and only reports a current fault for an unresolved condition. Legacy boolean-only holds also receive fresh checks. Nonterminal feedback after interrupted/ambiguous actuation resumes observation; no old command, pulse, travel timer or automatic bolt action is restored. Storage-integrity holds require explicit checking. Independent admin-only Check again actions in both interfaces rebuild only the affected controller with read-only checks, preserving approval and enablement. The new state schema prevents an older release from treating a disabled garage's retained approval as enablement.

Validation complete: all five jobs passed in [CI run 37836893163](https://github.com/pponce/homebridge-gdoor-admin-controller/actions/runs/37836893163) at `59580b416605bfbf022f092eb8f74e296c8adbdb`. This covers full regression/package checks on Node 22/24; actual Homebridge 2.0/2.4 child and full restarts during ordinary operation, outages and persisted faults; actual custom-UI IPC; desktop Chromium/mobile WebKit configuration and production web-controller recovery; and the original web-admin save flows. Both interfaces keep Enabled visible during a fault and recover through fresh checks without movement or repeated setup. The first CI pass found a missing UTF-8 declaration in the standalone browser test page; the test page was corrected to match the production page, with no runtime changes after implementation `449c1cb6ffb8840752cc55e23059e81f7906a0ec`.

Focused local lifecycle, engine, API, input, HomeKit reporting, storage and configuration checks passed, including idle communication loss and enablement migration. Sixteen unchanged legacy Python/Node cross-repository contract checks passed; default v1 shapes and the synchronized contract examples are unchanged. CI supplied the full runtime dependencies and browsers unavailable in the local workspace. Browser layout checks and screenshots are automated; no manual screenshot inspection is claimed. The owner updater pins this verified source plus the final validation documentation, checks the actual npm artifact, and follows stop → pinned install → start. No npm publication, owner installation or physical acceptance is claimed.

# 0.4.25 prepared for owner publication: LAN setup and live timings

The owner confirmed web access after correcting bind/origin settings in 0.4.24. New web setups now derive the LAN URL, listen address and strict backend origin together, preselect a single deCONZ connection, and show the saved running URL. Custom/proxy settings are retained behind Advanced network settings. Local address enumeration can fall back to manual IPv4 entry; no device probes or startup configuration mutations are introduced.

The new admin-only Controller page displays controller status, controller-default timings, per-input overrides with explicit inheritance, rearm waits and motor relay pulses. Review/apply uses a constrained timing-only operation with revision checks and idle/maintenance guards. It persists to the existing private profile store and updates the existing engine, router and pulse drivers in place. Commissioning, fault state, external-unlock state, device identities and feedback modes are retained. General full-profile edits retain their existing commissioning policy. Lost save responses require reload instead of replay. No Homebridge restart is needed for timing edits.

Validation complete: all five jobs passed in [CI run 37796837930](https://github.com/pponce/homebridge-gdoor-admin-controller/actions/runs/37796837930) on implementation `fef22deac7cc758455af5c1b9ad647c87d2a8799`: full regression and package checks on Node 22/24, actual Homebridge 2.0/2.4 with synthetic hardware, custom UI IPC, desktop Chromium and mobile WebKit. The 86 focused local checks cover persistence across restart, no device commands during saves, busy/stale/invalid rejection and an emulated WebSocket input flow after live per-device and pulse timing changes. Browser acceptance covers automatic LAN setup, custom-address retention, timing override inheritance, successive live saves, lost-response recovery without replay, read-only protection and existing user/PIN workflows. CI caught two browser-fixture issues (private-store initialization and opening mobile user details) and a stale timing-save success message; all were corrected before this passing run. Screenshots are CI artifacts; no manual visual inspection is claimed.

Homebridge readiness now reports a specific prerequisite failure, and the user-level PIN selector remains visible but disabled while setup is blocked. The exact cause on the owner's installed host is not established by its previous generic message. Both plugins are explicitly documented to require separate child bridges. Development branch and draft PR #1 were pushed with owner authorization; the 0.4.25 release also includes the owner-requested password-section clarification below. No npm publication, owner installation or physical acceptance is claimed.


The owner also requested visual separation for the signed-in account password form. Security now has a divided Change your password section naming the current web account. Password submission and account-management behavior are unchanged. Web asset changes now trigger the existing CI checks.

The final 0.4.25 package source `fafcb622c51219648ae7d36ab2e7576d3d7f0e8b`, including the signed-in account password section, passed all five jobs in [CI run 37804859346](https://github.com/pponce/homebridge-gdoor-admin-controller/actions/runs/37804859346). The owner update script pins that source, verifies the actual registry download, and only then runs Homebridge stop → pinned install → start. Simulated command checks confirm successful ordering, no service stop after a download failure, no restart after an install failure, and preservation of local edits. The subsequent updater/documentation commit does not change the pinned npm artifact.

# 0.4.24 ready for owner-test publication

All five jobs pass in [CI run 37731476101](https://github.com/pponce/homebridge-gdoor-admin-controller/actions/runs/37731476101) on implementation af338c806b389e6824f89e6d9a7d0733d88b849a: regression and exact npm package checks on Node 22/24, actual Homebridge 2.0/2.4 with synthetic hardware, actual custom-UI IPC, and desktop Chromium/mobile WebKit browser acceptance. Browser coverage includes original Admin/Regular read pages, first-admin setup, durable saves, lost-response recovery without replay, confirmed child-bridge alarm-PIN restart, page/session retention and existing Homebridge configuration flows. The final release checkpoint changes documentation only.

The integrated Node web administrator is implemented and disabled by default. General contains first-admin username/password setup; later accounts live in web Settings. Existing coordinator settings and pairing are retained. The original non-controller pages use the new backend and existing coordinator; standalone source/services remain unchanged. Update normally without uninstalling or removing the Home app bridge.

The confirmed alarm PIN workflow stops/starts only the separate deCONZ child bridge, keeping the web page/session available. It uses explicit Homebridge UI authentication, durable intent, reviewed source fingerprints, a private stopped-cache backup, exact PIN-only compare-and-replace and process/readback verification. This is the narrow original alarm-PIN storage dependency, not general connection discovery or a plugin-source patch. Unsupported hosts fail before mutation. Unknown PIN-write outcomes remain held; independent credential evidence is a documented remaining limitation.

See web-admin-setup.md for the first functional test and web-admin-alarm-pin.md for compatibility/recovery limits. The controller timers web panel remains a later phase. This source release is ready for owner-run npm publication and installation; neither those actions nor household/physical acceptance have occurred. The publisher must retain terminal input/output for manual browser-URL authentication. Verify publication before hb-service stop → add 0.4.24 → start, leaving Homebridge stopped on an installation failure.

The initial release-check failures were the new compatibility JSON missing from the package allowlist and a browser expectation for an intentionally hidden integration user; both are corrected. Historical progress below is retained; earlier missing-startup and live-PIN API blocker notes are superseded.

# Prior checkpoint: optional lifecycle and Homebridge setup

Current validation: CI run 37726951594 passed all jobs at ccd55b629d64082087aaae57b95e63a63c721380. This includes all unit regressions and package checks on Node 22/24; original Admin/Regular read pages; the production optional server with its actual Homebridge setup panel on desktop Chromium/mobile WebKit; user rename and ordinary PIN rotation; alarm timing save; a deliberately lost alarm-write response followed by review/recovery without a second gateway write; preferences, web accounts, activity and Regular owner protection; and the existing Homebridge configuration browser suite. Hardware and upstream alarm-tile synchronization were not tested by these synthetic fixtures.

At this prior checkpoint, the live PIN API remained unsuitable: it can log credential values and its immediate readback does not prove persistence across restart. The owner subsequently accepted the explicit restart workflow documented above. No feature removal or standalone-project change is authorized by that decision.

Validation: all controller and web-admin unit tests, package checks on Node 22/24, and desktop Chromium/mobile WebKit read flows passed in CI run 37726516336 for 841aa6fa716e4022ad9cec9409fb6edcd599a690. Added a production browser suite for the actual setup panel/server, user/PIN and alarm changes, response-loss recovery, preferences and account permissions; this next suite is pending. Shared gateway connections now point back to Homebridge General instead of offering the standalone broker edit/restart flow. Account and homebridge-deconz alarm credential UI remain intact. Original source hashes remain in the asset manifest alongside the explicit Settings adaptation hash.

Development branch only. Added OFF-by-default server settings, first-administrator setup, private backend certificate generation, listener lifecycle, saved deCONZ connection selection, an independent Save web settings action in General, and durable application preferences. Browser URL and strict backend Host/Origin are separate so an existing HTTPS reverse proxy can retain its own public certificate. Port conflicts fail without stopping another service; disabling keeps accounts/history and works without gateway access. Production composition uses the existing coordinator maintenance/keypad ports, durable transactions/backups/history, and read-only collection.

Twenty-six focused auth/storage/settings/lifecycle checks pass locally. Added production HTTPS/save/restart and management API tests; full controller regression, package, and browser validation are queued in CI. The supported homebridge-deconz alarm PIN adapter and full save/recovery browser acceptance remain required. This is not yet an owner-install release. No npm publication, host changes, other-plugin patch, or device command occurred; standalone remains untouched.

# Web admin Node port: protected writes and recovery checkpoint

Development only. Added private transaction persistence, one-delivery recovery, 20-policy-backup retention, original user/grant/PIN/alarm/protection plans and authenticated write dispatch. Runtime history, coordinator integration, setup/lifecycle and virtual keypad work remain. Fourteen new persistence/recovery/retention tests pass locally; full write-plan/schedule and existing browser validation is queued in CI because local npm dependency download was denied. The server remains disconnected from Homebridge startup and defaults OFF when integrated. No publication, install or physical operation occurred.

# Web admin Node port: original read-page backend

Development branch only. The current 40 checks pass locally, including exact Python read contracts and authenticated gateway/alarm dispatch. All 40 tests and package validation passed on Node 22/24, together with original-UI read flows on desktop Chromium/mobile WebKit for Admin/Regular accounts, in CI run 37720287210 (82b772944dae3db72ee640a3f1952d214e668ba8). Browser checks use real Node HTTPS/auth/backend but setup/history/transactions are synthetic ports in that browser check, not production implementations. See web-admin-node-status.md for remaining work and validation. The optional server still has no Homebridge startup hook and must default OFF. Non-controller pages are the current scope; the existing controller API will support a later timers/settings panel. No owner test install, npm publication or live cutover is ready yet. Standalone remains preserved.

# 0.4.23 ready for maintainer publication

All five jobs passed in [CI run 37717601855](https://github.com/pponce/homebridge-gdoor-admin-controller/actions/runs/37717601855) on implementation `cb6fae2d3efd85b795d4588ffa9ff8b8edbbc156`: Node 22/24, actual Homebridge 2.0/2.4, custom UI IPC, desktop Chromium and mobile WebKit. The browser checks cover on-demand connection forms and focus, saved connection cards, local bridge selection without duplicate choices, local records hidden from General after saving/deleting/discarding device drafts, remote connection deletion, and existing credential/save protections. Earlier browser failures were a decorative-plus accessible-name mismatch and a manual-removal fixture incorrectly using a local address; both are resolved.

Publish/install 0.4.23 as a normal update, retaining configuration, private data and HomeKit pairing. No uninstall or Home app bridge removal is needed. Source validation does not establish npm publication, owner installation or physical acceptance. Use the exact reviewed revision with scripts/publish-npm.sh, verify npm, then hb-service stop → add the pinned version → start; leave Homebridge stopped after installation failure.

The optional Node.js web interface remains development work on web-admin-node-port and is not included in this release. It must default OFF and require explicit owner enablement when ready for testing. The original standalone deployment remains preserved.

# Release 0.4.23 preparation

Combines the on-demand General connection form, distinct saved-connection cards, and automatic local Homebridge bridge presentation. No movement behavior or public API schema changes. Existing pairing and configuration are retained. Integrated web administration remains separate development work and will require explicit enablement, disabled by default.

Validation for this combined release is pending below. npm publication and owner installation are separate, unconfirmed steps.

# Unreleased: local Homebridge bridges stay in device/control setup

Automatically used bridges from the current Homebridge configuration no longer appear as connection cards in General. Devices and Controls show each local bridge once, select the existing local bridge after reload/save, and handle its private pairing PIN automatically. General still offers manually configured connections for other Homebridge instances. The General list excludes Homebridge loopback connections (127.0.0.1, localhost and ::1), as well as supported configured-local matches. This is presentation only, not an authorization decision. Unused automatic records stay hidden even when discovery is unavailable; existing bridge selections remain usable from Devices/Controls.

Resolved hardware profiles, internal connection records and private credentials are retained for compatibility; this is a presentation change with no data migration, commissioning change, polling or device command. Browser coverage checks the General list, single bridge option and selection retention.

# Unreleased: clearer General device connections

The connection form starts collapsed behind Add device connection. Add and Edit reveal it; successful Add/Update and Cancel close it again. A blank form can be cancelled without first typing, and opening it does not create an unsaved change. Manage connections still opens the relevant form and preserves an existing draft. Saved connections are named cards with a type label, address, masked-key status and a separate action footer. The primary Add button is visually distinct from existing connections. No credential lifetime, configuration-save or device-control behavior changes.

Desktop/mobile browser coverage now exercises the collapsed form, open/cancel focus, unchanged save status, edit/add completion and draft retention. JavaScript syntax checks passed. Browser validation is in progress; the first run exposed a button accessible-name mismatch from the decorative plus, now fixed with an explicit accessible name. These changes are included in the 0.4.23 release preparation. npm publication, installation and owner acceptance remain separate.

# 0.4.22 ready for maintainer publication

All five jobs passed in [CI run 37715458224](https://github.com/pponce/homebridge-gdoor-admin-controller/actions/runs/37715458224) on implementation `0ca0463c5900d19d959415eb04bef117b35df216`: 172 tests on Node 22/24, actual Homebridge 2.0/2.4, custom UI IPC and desktop Chromium/mobile WebKit. Browser coverage includes direct local bridge/accessory selection without crypto.randomUUID, connection-owned key replacement staged until save, automatic unused-key deletion, Undo/Discard/native-save failure protection, compact refresh, device selection/addition/removal/draft retention and overflow. The earlier save/color/order improvements remain included. Screenshots are CI artifacts; this is not a claim of live owner-host acceptance.

Update the existing `homebridge-gdoor-admin-controller` package to 0.4.22. Preserve configuration, private data and HomeKit pairing: no uninstall, bridge removal or storage archive is required. Publish the exact reviewed checkout with `bash scripts/publish-npm.sh REVIEWED_COMMIT_SHA`, verify the downloadable npm artifact, then `sudo hb-service stop`, `sudo hb-service add homebridge-gdoor-admin-controller@0.4.22`, `sudo hb-service start`. Leave Homebridge stopped on install failure. Publication and owner installation remain unconfirmed until performed.

The separate Node.js web-admin effort has begun on `web-admin-node-port` with pinned references and a route/module inventory. It is not included in this UI release.

# 0.4.22 additions: selectable Devices and Garage Door labels

Devices now uses a selectable row: Garage Door opener, Bolt / Lock, then each additional opener, followed by Add opener device. Only the selected device's settings render below. Add creates and selects a new draft device; switching preserves edits and saving preserves the selection. Renaming updates its selector immediately. Garage detail labels are Garage Door Details and Garage Door name.

The local bridge browser test exposed reliance on crypto.randomUUID, unavailable in the supported embedded-browser fixture. New connection IDs now use crypto.getRandomValues, matching the existing editor's compatibility approach. No device communication behavior changed.

# Release 0.4.22: connection-owned credentials and direct local Homebridge selection

Local Homebridge device/control setup now offers a bridge picker directly, with private PIN import through the existing supported local discovery API and Other Homebridge instance for manual setup. Accessory discovery remains filtered by role. No upstream patches, private cache access, native pairing or hardware commands are introduced.

New connections accept their credential directly with an internal generated reference. Existing connections show Key saved and Replace key; replacement creates a separate credential and switches references on configuration save, preserving the old credential until saved configuration no longer uses it. Removing a connection queues unused credential deletion after successful configuration save. Existing reference sharing remains supported and server-protected. The legacy credential maintenance panel is collapsed under Advanced credential maintenance for recovery/cleanup, outside the normal setup flow. Refresh uses a compact icon throughout. Existing settings and pairing are preserved.

The earlier pending deletion implementation passed all five checks in run 37714261200, including Undo, Discard and native-save failure protection. The combined connection flow has expanded browser coverage and awaits its own run. Source, npm publication, installation and owner acceptance remain distinct.

# Release 0.4.22: compact refresh and deferred key deletion

Configured-connection refresh is a compact circular-arrow icon beside the dropdown for deCONZ and Homebridge. Keys removed from draft usage but still referenced by saved settings can be marked Pending deletion with Undo. They are deleted only after both the coordinator and Homebridge configuration saves succeed, with the server still checking both saved sources. Discard/reload cancels pending deletion; failed configuration saves leave keys intact. Failed key deletion retains a pending marker and supports retry without reporting deletion success. Existing fully unused keys retain immediate confirmed deletion. No movement or protocol changes. Publication, installation and validation are tracked separately.

# Unreleased: compact configured-connection refresh

Replaced the shared Refresh configured connections text button with a circular-arrow icon beside the configured connection selector. This covers both deCONZ and Homebridge add/edit connection forms. Tooltip and accessible name retain Refresh configured connections, with a 44px target. Tailwind hides the complete selector/refresh row as before. Discovery requests, selection guards and saved configuration are unchanged. JavaScript syntax check passed; npm publication and installation are pending.

# Release 0.4.21: configuration UI refinements

Includes Manage connections beside the saved connection dropdown, Control source → saved connection → control type → device selection, Save configuration within Controls without closing the UI, Add another control wording, and red Not configured / amber Disabled / green Enabled garage cards and General overview. No controller movement or protocol changes. Existing configuration and pairing are retained on update from 0.4.20; do not archive/reset plugin data or remove its bridge.

All five CI jobs passed on implementation `1844809381e2b0a87e5c186120dadafbceb063a1` in [run 37712640939](https://github.com/pponce/homebridge-gdoor-admin-controller/actions/runs/37712640939): Node 22/24, Homebridge 2.0/2.4, custom UI IPC and desktop/mobile browser checks. This release preparation changes the version and documentation only. npm publication, installation and owner-host acceptance are separate and unconfirmed.

# Unreleased: garage status colors

Garage cards and the General overview now use red for Not configured, amber for Disabled, and green for Enabled in light and dark themes. Unsaved edits retain the saved operational color while labels describe pending changes; fault and maintenance text remain visible. No enablement or actuation behavior changes. Existing desktop/mobile status assertions were updated for the new mapping. The preceding Controls save change passed all five CI jobs in run 37712340764, including the desktop/mobile direct-save checks. Publication and installation remain pending.

# Unreleased: save from Controls

Added Save configuration next to the control creation area. It validates/prepares and saves through the existing serialized configuration transaction, preserves the selected garage/control and stays in the custom UI. The action explicitly saves all pending configuration changes. Disabled while clean, busy, noneditable or an unfinished connection form exists; the separate review route remains available. Existing control lists now say Add another control; empty lists retain Add control. Existing desktop/mobile browser scenario now exercises this direct save and checks no extra control is created and the editor stays open. npm release and installation are pending.

# Unreleased: control setup order

Control setup now shows Control source (deCONZ / Homebridge), the saved gateway/bridge connection, deCONZ control type where applicable, then device discovery. Control type no longer renders in the earlier name/enabled grid. The saved connection picker is shown once; shared device/bridge discovery remains unchanged for Devices. JavaScript syntax verification passed. No runtime or stored configuration changes. Included in the next release, not installed or published to npm yet.

# Unreleased: connection action layout

Renamed the shared connection action to **Manage connections** and placed it immediately to the right of the saved connection dropdown in the garage opener and bolt sections (and other uses of the same connection picker). The row wraps on narrow panels. Navigation, connection selection and runtime behavior are unchanged. Updated the existing browser navigation selector for the shorter label. This is a source-only change for the next release; do not republish 0.4.20 from this revised checkout.

# 0.4.20: package name transition

Prepared `homebridge-gdoor-admin-controller@0.4.20` from 0.4.19. Changed npm/repository metadata, Homebridge plugin registration, release name validation, and visible UI title. Runtime platform alias, storage, manufacturer marker, UUID derivation, protocol and controller behavior are unchanged. No integrated web admin is included. Owner accepts a fresh setup. Old npm releases remain intact; deprecation is deferred until owner acceptance. Validation and source publication are recorded below when complete; npm publication and host installation are not yet established.

# Development status

## General settings and garage status cards — 0.4.11

The owner reports that the new UI looks good and requests a General page, named private-key inventory/replacement, web admin setup, selected-garage Check & Enable, colored card states and enable/disable actions. The title is Garage & Bolt Coordinator. Work was prepared on config-ui-save-preview. At the owner’s request, version 0.4.11 is prepared for merge and the SSH Git/browser-authenticated npm/stop-add-start installation handoff.

General groups garage readiness, connection-key names with fixed masks and explicit replacement, and optional standalone-admin connection details. It never loads credential values. Garage cards use light green for enabled, light red for disabled and amber for unsaved/incomplete setup or reported issues, with text labels as well as color. Enable opens existing explicit commissioning checks for the selected garage. Disable is immediate and durable but idle-only; it sends no hardware commands and leaves other controller instances intact. The optional authenticated disable endpoint requires current revision and boot identity. API documentation is synchronized with the companion administrator.

The web admin virtual keypad is independent of physical inputs. Its old two buttons are replaced by one dropdown: Not used, use a named physical keypad's alarm, or enter alarm details. Not used hides the alarm fields. Existing scopes remain visible/preserved; selecting a physical source copies its scope, with no live rebinding or alarm command. No admin-online detector is claimed: coordinator API availability is not evidence that the web admin is installed.

The owner also asks whether renaming is safe. 0.4.10 uses the full profile hash, so any rename previously removed commissioning. The preview preserves an already-valid enablement record through a reviewed name-only edit and restart, without changing the stored hash format or accessory IDs. Disabled profiles remain disabled, and device/behavior edits still require checks. HomeKit publication/timing/diagnostic defaults and the standalone-admin runtime are unchanged.

Focused runtime tests pass for name-only persistence, disabled/behavior-change exceptions, and durable disabling with stale/busy rejection, no hardware writes and preservation of another controller. All 145 unit tests and 16 cross-repository checks pass locally. The initial CI run passed Node 22/24, Homebridge 2.0.0/2.4.0 and actual custom UI server IPC, but the ten-minute browser dependency installation timed out before running browser tests. The browser job now uses the matching official Playwright 1.58.2 Noble image with preinstalled browsers/system libraries; The browser run then caught an accessible-label mismatch in the new keypad selector. Controls now expose their concise labels separately from help descriptions. Failed probe requests also mark the garage amber. The corrected combined gate passed as recorded below. This is source preparation, not npm publication, owner installation or physical acceptance.


[CI run 37665272198](https://github.com/pponce/homebridge-gDoorAndBolt-coordinator/actions/runs/37665272198) passed all five jobs on release implementation 365e01c642a6ce3252d7272c40dbb7d9422926a1: 145 tests on Node 22/24, actual Homebridge 2.0.0/2.4.0, custom UI server IPC, desktop Chromium and mobile WebKit. Browser coverage includes General, scoped enablement, red/amber/green card states, busy Disable protection, failed probes, hidden secret names/replacement, preserved drafts, optional/manual/copied keypad scopes, native Save/toasts/failure recovery and mobile overflow. Its parent modal is modeled, not a live Angular Homebridge install; screenshot artifacts are generated but have not been visually inspected here. This later notes-only revision preserves the tested implementation. The 16 cross-repository checks passed locally, with API documents identical. npm publication, owner installation and physical acceptance remain separate, unconfirmed milestones.

## Configuration UI release — 0.4.10

At the owner's request, the tested `config-ui-save-preview` work was fast-forward merged into main as version 0.4.10. It combines the native configuration save/toast/footer flow and refreshed styling with main's 0.4.9 reporting experiments. The preview was four commits ahead of main with no divergence. No controller movement code, reporting defaults, API contract or standalone-admin runtime changes are included in this release.

[Release CI run 37645305805](https://github.com/pponce/homebridge-gDoorAndBolt-coordinator/actions/runs/37645305805) passed all five jobs on main revision `53027491e867f43addadf60ecb5f9870e39cb2a8`: 142 tests on Node 22/24, actual Homebridge 2.0.0/2.4.0, custom UI server IPC and desktop/mobile browser checks. The browser checks model Homebridge's parent footer/API; actual owner-host modal acceptance remains outstanding. Package dry-run and the focused six save-flow tests passed locally, and all 45 packaged source files matched the merged Git tree. This subsequent notes-only commit preserves the tested implementation. npm authentication is not available in this workspace, so publication requires the maintainer's existing browser-login release script. Source is merged and ready; npm publication, host installation and live modal/Apple Home acceptance are not established. See [release instructions](npm-release.md).

## Configuration UI save experience — separate development branch

The owner requests starting the Roborock-inspired configuration UI work while reporting experiments continue. Prepared on `config-ui-save-preview`, version 0.4.10-dev.0, preserving main's 0.4.9 test release. [Implementation notes](config-ui-experience.md) pin the upstream UI and Homebridge modal references and explain the native Save/toast contract.

The plugin now awaits configuration persistence, shows a native success toast, and enables the host's bottom Save/validity indicator to finish the modal. Drafts disable that action immediately while typing. Managed saves mirror only confirmed settings and preserve child-bridge metadata; partial native-save failure retries without reapplying the controller, while an uncertain apply response requires a reload. The redesigned local stylesheet preserves the three tabs, adds stronger buttons and an Add a garage door label, follows Homebridge theme changes, and clarifies immediate commissioning. No controller movement/reporting code or standalone-admin runtime is changed.

All 142 local tests and package dry-run pass. [CI run 37642891710](https://github.com/pponce/homebridge-gDoorAndBolt-coordinator/actions/runs/37642891710) passed on implementation revision `2b5876b8f2266c97a7db680501ad0766d1ed72a7`: Node 22/24, actual Homebridge 2.0.0/2.4.0, actual custom UI server IPC, desktop Chromium and mobile WebKit. Browser checks cover the modeled native footer/API contract, successful setup/managed saves, delayed and rejected native saves, uncertain apply reload, metadata preservation, explicit commissioning, draft-preserving private-key saves, live theme changes and overflow. The run includes desktop/mobile screenshot artifacts. Those screenshots have not been visually inspected in this workspace, and actual host-modal acceptance remains outstanding.

Local browser binaries could not be downloaded under this workspace's network policy. GitHub PR creation returned internal errors, so the existing CI workflow also accepts this isolated preview branch directly, with the same read-only permissions and checks. At the end of this preview stage, the source was saved and tested, but no draft PR, merge, npm publication or owner installation had been completed. Main still held the reviewed 0.4.9 release. A later notes-only commit preserved the tested implementation. The owner-requested 0.4.10 integration is recorded above.

## Next reporting experiments — 0.4.9 preparation

The owner requests proceeding directly from 0.4.6 failures and 0.4.7 successes to the next experiments. No mandatory 0.4.8 ON/OFF/ON trial is required, and no same-process success/failure/success result is claimed. The cause of Home's lingering Closing display remains unconfirmed.

Prepared independent event-only and subscriber-inspection-only tracing plus a garage-only setImmediate publisher with diagnostics off. Runtime switches preserve connections, profiles, commissioning and movement behavior. The deferred queue coalesces to the latest complete report and rejects obsolete direction, binding, freshness, fault/hold or shutdown state. Bolt reports remain inline; synchronous GET protection and legacy terminal pair order/repeats remain. Startup and cleanup retain full diagnostics/inline reporting; a future default-off release requires validation with diagnostics off.

The guided --experiment command requests one owner-operated cycle with no polling while waiting, verifies boundary continuity and restores baseline on completion/interruption. The older ON/OFF script remains optional. API documentation is copied to the standalone admin; its runtime/install do not change. Regression coverage includes mode isolation, queue cancellation/races, API authorization/validation and script restoration; real Homebridge checks now exercise all three new modes. All 136 local Node tests and 16 cross-repository checks pass; npm package dry-run succeeds.

[CI run 37577983786](https://github.com/pponce/homebridge-gDoorAndBolt-coordinator/actions/runs/37577983786) passed on implementation revision `7b809b5cbde108f4c7ff8440cf1172e39b75b572`: all 136 tests on Node 22/24, actual Homebridge 2.0.0 and 2.4.0, custom UI server and desktop/mobile browser flows. The real bridges delivered all four terminal fields and bounded repeats in each new mode, retained subscribers, preserved actuator sequences and restored full/inline. Actual HAP checks also cover deferred read-race protection, reversal coalescing and rebind cancellation. Version 0.4.9 is ready for maintainer npm publication and the events-only owner trial. Later documentation-only commits retain this implementation. npm publication, host installation and Apple Home acceptance remain separate, unconfirmed milestones.

2026-10-06: owner testing has exposed HomeKit reporting and physical-input failures. Physical acceptance is not established. The owner has stopped the old services and enabled the new coordinator. The initial disabled-install instructions below describe the earlier cutover stage; the active work is the 0.4.8 controlled recording comparison at the end of this document.

## Validated source

- Coordinator: `295f995f8484095b9534054e0fc7f124467ef7f9`, package `0.4.0-dev.1`. [Passing release checks](https://github.com/pponce/homebridge-gDoorAndBolt-coordinator/actions/runs/37528567117).
- Companion administrator: `c43a269646fd79b919cf5c99b0871efbfbe6550e`, package `0.5.0.dev1`. [Passing release checks](https://github.com/pponce/homebridge-deconzKeypadAlarm-admin/actions/runs/37527386237).
- Later documentation-only commits retain this tested implementation. Requirements: Homebridge 2 and Node 22/24; the standalone administrator additionally needs Python 3.10+ and same-host access to the loopback API.

## Implemented and checked

The commissioned runtime publishes a combined Garage Door and optional Lock, with Tailwind/deCONZ and supported Homebridge service adapters, generalized live inputs, relay stop/reverse and partial-travel estimates, durable journals, request deduplication, idle recovery/auto-bolting, profile review/apply/cancel, private credentials, virtual-keypad outcomes and durable maintenance. For the owner, HomeKit and virtual keypad use Tailwind; physical keypad/button use the separately configured Aqara opener relay. Startup, discovery and probes never actuate.

The modern custom settings screen has garage cards, guided Devices/Inputs/Behavior sections, device discovery, private connection keys, feedback questions, review-before-save and explicit checks/enablement. The companion administrator keeps its own URL and full generic interface and shares the profile editor and API.

Validation passed:

- 89 Node tests on Node 22 and 24, including live loopback WebSocket inputs, driver protocols, faults, restart holds and relay interruption.
- Actual Homebridge 2.0.0 child bridge: no startup writes, commissioning, both accessories and HAP open/close with the expected bolt sequence against synthetic hardware.
- Actual custom settings server IPC/API integration, plus Chromium desktop and WebKit mobile configuration flows, including plain-HTTP-compatible profile creation.
- Package contents check and 16 actual Node/Python cross-repository tests, including profile changes, commissioning, keypad delivery, coordinated movement, deduplication and maintenance.
- Companion administrator: 28 client/installation checks on Python 3.10/3.12, 162 retained application checks on Linux, and existing desktop/mobile plus Controller-page browser checks.

At completion of the pre-release validation above, npm publication, live host installation, household state transfer and physical acceptance had not occurred. The later owner-reported publication/installation is recorded below. Remaining acceptance is on the owner's host: identities/wiring, travel and pulse timings, real HomeKit/keypad/button behavior, maintenance and rollback. Timers estimate travel; relay state is not physical bolt-position sensing. Native HomeKit pairing, unsupported generic devices and timer-only bolt feedback are outside this build. The original installation/source remains unchanged. Source reference: pponce/garageDoorController@7d4e0f04e4ef3631e721e571adb292cf11988e87.

## npm publication preparation

Version 0.4.0 removes the development-only publication block, declares public npm publication and includes a maintainer release script. Coordination, drivers and UI behavior are unchanged from the validated source above; the API now reads its version label from package metadata. The script packs reviewed tracked files, publishes once and verifies registry integrity; it can verify an already-published identical artifact after an interrupted connection. Local release validation passed 90 tests and the 16 cross-repository checks. The owner subsequently completed publication and reported installation; see the setup feedback entry below. See [npm-release.md](npm-release.md).

## Initial owner setup feedback — 2026-10-06

The owner's npm output reported acceptance of 0.4.0; the short registry verification window expired while npm was processing it. The owner then reported successful installation with `sudo hb-service add homebridge-gdoorandbolt-coordinator`. Configuration is in progress; physical acceptance is not established.

Recorded [owner setup feedback](owner-setup-feedback.md): make **Add a garage door** prominent within the introductory panel, distinguish saved key names from accessory names, explain the Tailwind/deCONZ credentials, and clarify key saving versus configuration review. This is a documentation-only update; the installed UI is unchanged. No runtime tests are needed for these notes.

## Aqara T2 discovery fix — 0.4.1 preparation

During owner setup, the Aqara motor output was missing from discovery. The upstream deCONZ T2 DDF declares its relay outputs as **On/Off switch**, while 0.4.0 allowed only **On/Off light** and **On/Off output**. Version 0.4.1 adds the missing type consistently in discovery, configuration validation, the schema and the output driver. Identity, reachability, explicit enablement and bounded pulse cleanup checks remain in place. The shared administrator editor/API need no change for this additional output type. Household identities and keys are excluded from this change.

Regression coverage includes configuration and a single ON/OFF pulse for a synthetic T2, read-only protection and identity mismatch rejection; actual UI server discovery; and selecting the motor in desktop/mobile browser checks. Local validation passed all 91 Node tests and 16 Node/Python integration checks; the delayed npm availability regression also passes. [CI run 37538281557](https://github.com/pponce/homebridge-gDoorAndBolt-coordinator/actions/runs/37538281557) passed on implementation revision `e05edbf3241fab3f9a3c07c5f25f08d012531c88`: Node 22/24, actual Homebridge child bridge, actual custom UI server discovery, and desktop/mobile selection. Subsequent notes-only changes do not alter that implementation. This is a prepared source update, not a published/installed npm update or physical acceptance. The release script now waits up to ten minutes for npm availability and prints authentication URLs without launching a browser. The remaining setup UX feedback is still a separate backlog.

References: [upstream T2 DDF](https://github.com/dresden-elektronik/deconz-rest-plugin/blob/master/devices/xiaomi/xiaomi_dcm-k01_t2_dual_relay.json) and [type constants](https://github.com/dresden-elektronik/deconz-rest-plugin/blob/master/devices/generic/constants.json).

## Keypad activation fix — 0.4.2 preparation

The owner installed 0.4.1, selected the discovered Aqara motor output, and stopped/disabled the four old controller/admin services. The first activation attempt remained uncommissioned. Read-only checks passed the door, bolt, motor output and indoor button, but the physical keypad failed `input_keypad_not_enrolled`. This was a plugin protocol assumption: `config/enrolled` is an internal IAS process field marked `public: false` by deCONZ, not a required public REST field for an ancillary keypad. The standalone controller verified the configured alarm's exact keypad membership instead.

Version 0.4.2 validates the ancillary keypad type and configured alarm membership alongside the existing gateway/resource identities, enabled/reachable state, timestamp, action and stream checks. It does not re-enroll or write alarm configuration. Synthetic REST fixtures now omit the private field so the real commissioning and live-input tests exercise the public protocol. Missing alarm membership, disabled/unreachable inputs and identity changes remain rejected.

The Homebridge settings **Check connections** action additionally checks all motor relays and enabled physical inputs and identifies the failing control. These extra results are local to the Homebridge custom UI; the standalone administrator's v1 API contract stays unchanged. Activation still rechecks hardware and requires explicit confirmations. Previously recorded setup UX improvements remain pending.

Primary source: [deCONZ config/enrolled definition](https://github.com/dresden-elektronik/deconz-rest-plugin/blob/a4c17adfa04abc63637ad17de7f85256a825a2cb/devices/generic/items/config_enrolled_item.json). Existing implementation reference: `pponce/garageDoorController`, `scripts/observe_keypad.py`, `checked_sensor` and `checked_alarm`.

Local validation passed all 93 Node tests and 16 Node/Python cross-repository tests. [CI run 37542605200](https://github.com/pponce/homebridge-gDoorAndBolt-coordinator/actions/runs/37542605200) passed on implementation revision `334e4a6c7ebac02fe1d3b1d9fce5a01a026dfcaf`: Node 22/24, actual Homebridge child bridge, actual custom UI server complete control checks and commissioning, and Chromium desktop/WebKit mobile failure-and-success reporting. Subsequent documentation-only changes preserve that tested implementation. Version 0.4.2 is ready for maintainer publication and owner installation; neither npm publication nor physical acceptance is established by these tests. The publisher retains manual browser URLs and up to ten minutes of registry verification.

## Owner activation follow-up — 2026-10-06

After receiving the 0.4.2 publication/update instructions, the owner reported successfully enabling the garage. Supervised HomeKit, indoor-button and physical-keypad movement tests have not yet been reported. The disabled Homebridge footer Save and a still-visible review action left completion unclear; the next UI update must distinguish immediate persisted enablement from pending configuration edits and offer a clear completion/close action. See the setup feedback notes. The new standalone administrator still needs owner installation and migration.

## First movement failures and settings audit — 0.4.3 preparation

The owner subsequently reported that HomeKit and a correct physical keypad PIN opened the door, but the separate bolt tile continued to display Locking. HomeKit close moved the door and eventually locked the bolt while the garage tile displayed No Response. The indoor button did not operate either direction, and an incorrect physical PIN did not close. The current live profile/status snapshot has not yet been received; do not assign every reported symptom a single proven root cause.

The correction updates both current and target Lock characteristics when the shared controller moves the bolt; reports the requested garage direction during retraction; separates routine observations from movement ownership so reads do not reject commands or repeatedly disarm inputs; clears stale idle communication errors on successful operation reads; and prevents periodic deCONZ health reads from consuming or discarding an otherwise fresh live input event. Commands admitted during an idle read claim the worker immediately, wait before any actuator write, and remain blocked if the read discovers an identity/physical fault. Stop/maintenance serialization includes outstanding observations. No actuator retries, settings migrations or live hardware commands are introduced.

Regression checks cover the original input routes and valid/invalid keypad semantics, a fresh event racing health polling, prompt HomeKit acknowledgement during observation, cached Lock target event notifications, healthy characteristic reads during travel, and prevention of overlapping actuation. Local validation passed 101 Node tests and all 16 Node/Python cross-repository checks. [CI run 37546238676](https://github.com/pponce/homebridge-gDoorAndBolt-coordinator/actions/runs/37546238676) passed on implementation revision `8075186d543095ed9153909b97693ea2b5ee1996`: Node 22/24, actual Homebridge child bridge with the new event/acknowledgement assertions, actual custom UI server, and desktop/mobile configuration flows. Later documentation-only changes preserve that implementation. Version 0.4.3 is prepared for maintainer publication and supervised retesting; these checks do not establish npm publication, installation or physical acceptance. The management API contract and companion administrator code are unchanged.

The [complete field-name mapping](settings-mapping.md) records all 18 original page timers/reporting controls, the interruption checkbox, and new plugin fields. Five reporting settings have no equivalent. The separate behavior audit records changed defaults/ranges, two-pass idle recovery and exact Aqara event-gate parity as remaining gaps. The new controller did not import the old saved values. This patch does not resolve those other gaps or the setup UI backlog, and it must not be described as full original-controller parity.


## Delayed Closed display — 0.4.4 preparation

The owner confirmed 0.4.3 installation and, after enabling the saved profile again, completed an indoor-button open/close cycle through the motor relay. Bolt Lock status displayed Unlocked and Locked correctly. The garage remained Closing in Apple Home after the coordinator reported closed, locked, idle and fault-free in two fresh API samples; it eventually changed to Closed. This establishes delayed client reporting after internal completion, but does not identify exactly where the original notification was lost or delayed.

The disabled status originally supplied was from before re-enablement. Later saved history contained an enablement record and a preceding settings apply, with no pending/unknown requests or restart-review event. The history does not identify a changed field, so it cannot prove reinstall cleared enablement. An isolated persistence check retained enablement across a clean restart and unchanged review/apply; a deliberately unfinished saved request correctly required review.

The indoor control's effective closing retraction wait was confirmed as zero. Source inspection still found multiple sequential pre-command state/identity checks, including a read inside zero-duration hold. That latency is separate from the delayed Closed display. The subsequent owner-requested closing change is documented below; it shares the 0.4.4 release with the notification correction.

The accessory publisher now sends explicit current/target terminal notifications through Homebridge's sendEventNotification API, then repeats them twice at two-second intervals. Ordinary unchanged polls do not restart the repeat budget. Each delayed send checks current runtime state, actuation enablement, worker ownership and observation age; changes, faults, unavailable state, profile removal and shutdown cancel pending sends. Targets with no previous command agree with a known terminal state on startup. There are no fake intermediate values, characteristic SET calls, hardware writes or actuator retries in reaffirmation.

This is a bounded reporting mitigation consistent with the original controller's terminal-state reaffirmation, not a claim that Apple Home must redraw immediately. The five original configurable notification/reconciliation fields are still not exposed; 0.4.4 uses a fixed garage notification policy. The companion administrator and API contract are unchanged, and saved controller configuration is not migrated or rehashed differently.

Local validation passed all 105 Node tests, including cached-terminal reaffirmation, repeat limits, cancellation on direction/availability/ownership changes, stale observations, removed profiles and shutdown. Package dry-run and JavaScript syntax checks passed. CI run [37555372376](https://github.com/pponce/homebridge-gDoorAndBolt-coordinator/actions/runs/37555372376) passed on implementation revision `ed3128d6a39ecdecd8ab3f248f124dd6be86884b`: Node 22/24, actual Homebridge 2 child bridge, custom UI server, and desktop/mobile configuration flows. The Homebridge test verified both current/target terminal events and later same-value current events after HomeKit and physical-button open/close, without additional actuator commands. This CI run validated the notification change before the owner requested the faster-closing behavior below. It does not validate the later movement changes; combined validation is recorded separately. Physical acceptance on the owner's host remains outstanding.


## Faster closing — owner-requested behavior change in 0.4.4

The owner clarified that the original unconditional pre-close OFF/confirmation was not the intended zero-wait behavior. The existing Before closing value now controls this distinction: zero starts after a needed unlock command is acknowledged, without waiting for OFF readback; positive values retain OFF confirmation followed by settling. When the initial fresh sample is already OFF, no redundant OFF request is sent. Closing reuses that sample rather than performing repeated complete checks; adapter preparation older than 1.5 seconds requires another read. No false unlocked sample is manufactured.

A pending initial unlock is carried into both ordinary and interruptible closing loops, so delayed readback does not cause another OFF request. Retraction monitoring, one correction per later observed extension, bolt timeout, closed confirmation, final extension, durable ownership, and ambiguous-write holds remain in force. There is no assumption of a fixed travel clearance and no change to opening behavior, motor routes, saved configuration or API fields. The existing zero setting now explicitly permits overlap of retraction and closing travel; positive values retain the wait. UI help and routing documentation describe this change.

Combined local validation passed 112 Node tests, including recent-check reuse, the initially-ON zero/positive-wait distinction, no duplicated pending OFF, closed-before-retracted handling, ambiguous unlock, slow-adapter freshness and the interruptible relay path. Syntax checks passed. Combined CI [37556364178](https://github.com/pponce/homebridge-gDoorAndBolt-coordinator/actions/runs/37556364178) passed on implementation revision `27b491a613ffddbd61f84329bfbe3e3d57203d87`: all 112 tests on Node 22/24, real Homebridge child bridge with HomeKit and physical-button operations and terminal event subscriptions, custom UI server, and Chromium/WebKit desktop/mobile configuration checks. Later documentation-only changes preserve that implementation. Version 0.4.4 is ready for maintainer publication and supervised testing. npm publication, owner installation and physical acceptance are not established by these checks.

## Owner-tested 0.4.4: faster closing works; live Home display remains unresolved

The owner subsequently confirmed 0.4.4 running after publication and installation. The indoor button opens and closes through the configured motor path; closing starts substantially faster. Opening displays Open and Unlocked correctly. After physical closure and extension, Apple Home can remain Closing and Unlocked until the app is closed and reopened. This display regression did not occur with the owner's former standalone/controller and HTTP Webhooks Plus setup. The previous notification mitigation did not resolve it; do not call the display issue fixed or require routine app restarts as the solution.

Two later management samples showed closed, locked, idle, enabled and fault-free. Direct bolt feedback and all four HAP characteristic reads also agreed with Closed/Locked. These prove correct values when read, not delivery of the preceding live event to Home. Movement logic is unchanged during this investigation.

Source comparison confirms ordinary publication already uses updateCharacteristic/updateValue, not setValue. Garage terminal notifications are explicit in 0.4.4; separate explicit bolt repeats from the former publisher remain absent. No exact root cause is established. Added a [read-only live event capture](homekit-reporting.md) for the installed version and extended the real Homebridge smoke test to execute that script, subscribing to all four characteristics on one connection during HomeKit and physical-button cycles. Previous smoke coverage used separate connections and did not subscribe to LockCurrentState.

Local validation passed all 113 tests, including fragmented-frame, multi-characteristic and tile-selection checks. CI [37558858679](https://github.com/pponce/homebridge-gDoorAndBolt-coordinator/actions/runs/37558858679) passed the Node 22/24 checks and actual Homebridge 2 child bridge on revision `877da33f9971c43bfb74e43a45772198639a07b0`: the exact diagnostic received all four states on one connection during both HomeKit and physical-button cycles, with no extra hardware writes or credential output. The unrelated configuration UI job was still running when this note was recorded. This confirms the diagnostic works with real HAP events, not that the owner's Apple Home display is fixed. These are investigation tools and tests, not a new npm release or an asserted runtime fix; do not republish 0.4.4 from this changed checkout.

## Owner live-event capture: final events arrive at the diagnostic; Home remains stale

The owner ran the capture against 0.4.4. In that cycle the lock updated promptly in Home, but the garage remained Closing. The diagnostic received Locked current/target at 41.71 seconds, Closed current/target at 42.02 seconds, and two further Closed pairs at 44.02 and 46.02 seconds. The engine was already closed, locked and idle by its 41.92-second sample. No later contradictory garage push appeared before capture ended. These are relative elapsed times, not household timestamps.

Navigating between views/rooms inside Home did not refresh the stale tile; leaving and returning to the app did. The owner subsequently clarified that the bolt can have the same intermittent stale-display behavior, so neither reporting issue is considered physically accepted or resolved. This evidence proves push delivery to the diagnostic's local connection. It does not prove delivery to the separately paired Home/home-hub connection or application of events by its client.

The old controller's native reporting path was HTTP POST to HTTP Webhooks Plus at `/v1/accessories/<id>/state`, sending currentState, targetState and notify. That plugin owned the tiles, stored the reported state, then called updateValue or sendEventNotification. The new plugin owns the tiles and calls those HAP reporting methods directly. Restoring HTTP calls is not inherently required for equivalent reporting; inspect actual subscriber delivery and client behavior before changing hardware coordination or asserting that another repeat policy fixes the regression.

Code comparison found reporting-order differences, including a target-close event before the closing-current event in this trace, but has not established them as the cause. Intermittent stale bolt state also requires attention to the shared delivery path. Next distinguish whether the stale state is isolated to one Home client or shared across Apple devices, then obtain appropriately scoped subscriber/delivery evidence if needed. No movement or reporting runtime changes were made for this evidence update. All jobs in CI 37558858679 have now completed successfully; documentation-only follow-up needs no additional CI run.

## Reporting source comparison requested by the owner

The owner confirmed the device/OS are the same as with the working old stack and asked to focus on HTTP Webhooks Plus versus the new plugin rather than client-version troubleshooting. Completed a [pinned source comparison](homekit-reporting.md#comparison-with-http-webhooks-plus) covering the README, StateAccessory implementation, state API, static registration, original controller publisher, and coordinator 0.4.3/0.4.4.

Both use the same Homebridge HAP constructors and reporting methods, but their reporting contracts are not equivalent. Concrete gaps include the old bolt repeat/reconciliation policy and all five controls, a different preparation-state publication boundary visible in the owner trace, live-runtime getters versus a committed per-accessory report, and the missing superseded-SET completion guard. Both engines assign state before publishing; old snapshot atomicity must not be misrepresented as an atomic Home-client delivery guarantee. Also, current-before-target ordering existed in 0.4.3 when the problem already occurred, so changing the 0.4.4 ordering alone is not a supported root-cause claim. Findings are documented as confirmed differences with explicit relevance/limits. No runtime edit, new package version, physical test or additional CI run was made for this source audit.

## Reporting correction — 0.4.5 preparation

The owner requested an implementation fix after the comparison. The publisher now commits a per-accessory report for both tiles before sending any events. Synchronous callback getters return that report with freshness/availability checks. This deliberately restores the old publisher's GET contract: HAP's async onGet path awaits even an immediate returned value, leaving a window for an earlier read to overwrite a newer reported characteristic value. A new actual-HAP regression first reproduces that baseline race for garage and bolt, then checks that a report arriving after read start survives read completion with the new handlers. This is a concrete race being corrected, not proof that it caused the owner's particular stale display.

Both tiles publish current then target, with three explicit reports two seconds apart on a new terminal garage state or bolt state. Each publication uses one HAP reporting method per field, not an ordinary update followed by a duplicate explicit update. Ordinary runtime observations continue reconciliation. Reads and events share the committed values. Preparation now reports the matching Opening/Closing current with its new target; this represents preparation, not sensor proof of travel. A target generation guard rejects delayed SET completions superseded by newer feedback, and cached/new accessories initialize their reports during sync. Report timers are canceled or revalidated for changes, faults, expiry, removal, rebuild and shutdown.

Movement code, faster-close logic, profile normalization/hash, saved values, credentials, enablement and management API are unchanged. The five original configurable reporting controls remain a separate gap: this patch restores fixed bolt reporting behavior, not those configuration fields or the old configurable reconciliation interval. No extra actuator command is sent by publication or repeats.

Local validation: all 118 Node tests pass. CI [37561922369](https://github.com/pponce/homebridge-gDoorAndBolt-coordinator/actions/runs/37561922369) passed on implementation revision `65498e621e2abd40f25130446a86ff5df8155896`: Node 22/24, actual Homebridge/HAP, actual custom UI server, and Chromium/WebKit configuration checks. The actual-HAP test reproduced the earlier read overwriting a newer garage/lock value with the old handler, then verified the corrected handlers preserve the new values. The first integration run also exposed delayed availability publication after commissioning; the runtime now publishes the end of the configuration hold immediately, which passed the rerun. No hardware polling or command was added to that publication. The real bridge test now also requires repeated bolt events on the same four-characteristic subscription after HomeKit and physical-button cycles. npm publication and the owner's live Home display verification remain outstanding.

## Owner-tested 0.4.5: bolt responsive, garage still Closing

The owner installed 0.4.5 and reported prompt bolt status, but the garage still remained Closing while Home was open. The confirmed GET/report race correction is therefore not a complete explanation or solution for this garage display issue. Current-before-target order was already restored in 0.4.5, matching 0.4.3. The owner explicitly requested garage-first investigation with no further bolt-reporting change.

The owner emphasized that the prior controller + HTTP Webhooks Plus + deCONZ + Homebridge setup worked well and must be the reference for preventing and investigating regressions. This is now a working agreement in AGENTS.md. The earlier audit compared the newer generic Plus publisher without tracing the complete deployment history. The original repository's September 20 “Live notification update verified; two tile cycles successful” entry confirms that the owner installed and successfully tested three terminal notifications. Its updater explicitly set homekit_notify_repeats=3; this was not an unknown opt-in in that recorded installation.

The historical working patch in scripts/update_garage_feedback.py sends TargetDoorState first, then CurrentDoorState, after committing both values. The newer generic Plus StateAccessory applies the controller's current-first payload in insertion order. These are different implementations and must not be conflated. The initially drafted current-only 0.4.6 experiment was not committed, released or installed; it has been replaced by the source-backed legacy garage terminal sequence.

Version 0.4.6 retains the synchronous GET/race protection and changes only explicit garage terminal notifications to target first, current second, including the two bounded repeats. Ordinary garage updates and all bolt reporting stay unchanged. This reproduces the recorded legacy explicit notification sequence, not every aspect of the former HTTP scheduling or the later generic Plus plugin. The engine, faster close, configuration, commissioning and API remain unchanged. Whether this resolves the owner's Home display is still unverified; notification order is not a proven root cause.

All 119 local Node tests and the package dry-run pass. CI [37564179400](https://github.com/pponce/homebridge-gDoorAndBolt-coordinator/actions/runs/37564179400) passed on implementation revision `e921f8496c07e78850c8e8d1487eca1452a45d34`: Node 22/24, actual HAP/Homebridge child bridge, custom UI integration and desktop/mobile browser flows. Checks require the source-derived target/current pair at completion and on both repeats, unchanged bolt pairs, no additional actuator writes, preserved read-race protection, and actual-HAP event order. This is ready for maintainer npm publication and the owner's Home display test; neither is established by CI success.

Owner installation sequence is explicitly `sudo hb-service stop`, `sudo hb-service add homebridge-gdoorandbolt-coordinator@0.4.6`, then `sudo hb-service start`. Complete SSH Git update and npm verification first; print authentication URLs without launching the browser and allow ten minutes for registry verification. On installation failure leave Homebridge stopped. Keep the original controller/web services stopped.

The owner also requested a later configuration UX update using `mathiashornbek/homebridge-roborock-matter` as the reference: retain current tabs/features, adopt its colors/button treatment, successful-save toast, and a working bottom Save control with validation indication alongside the custom save action. This is deferred until the HomeKit status test is resolved; no framework or design has yet been selected or copied.

## Owner-tested 0.4.6 still Closing; diagnostic 0.4.7

The owner reports the same lingering garage Closing display after 0.4.6. Changing terminal notification order is not a sufficient fix. The bolt behavior remains accepted and unchanged. Re-entering Home immediately shows the correct state, consistent with a refresh/read correcting stale live state, but the actual Home read sequence has not yet been captured. Do not attribute this to iOS or claim that a local diagnostic subscriber proves Apple Home received/applied the event.

Registration source was checked: static Plus and dynamic coordinator accessories both become Homebridge HAP accessories bridged through the same notification implementation. No registration fix was established. The next step is evidence from existing paired HomeKit connections, rather than another notification-order or timing experiment.

Version 0.4.7 adds a bounded, in-memory, read-only reporting trace and optional authenticated GET /v1/homekit-reporting. It records published values with subscribers at publication time, GET values with anonymous client labels, reported versus HAP cached values, event permissions, current paired/unpaired subscriptions, pending coordinator events, request-in-progress state and socket byte counters. No addresses, pairing identities, keys, names or unrelated accessory values are retained or returned. Guarded reads of HAP internals may report unavailable on unsupported versions; no HAP method, socket, subscription or transport is replaced or modified. Queue/counter observations do not prove remote rendering.

The existing capture script's --reporting mode reads only the management API; it does not create a HAP subscriber or trigger characteristic GETs. The owner will keep Home visible for an indoor-button cycle, wait ten seconds if stuck, then leave and re-enter Home once so the trace can capture any fresh reads. API documentation is synchronized with the administrator; its behavior and install do not change. This is diagnostic instrumentation, not a claimed root-cause fix. All 125 local Node tests, the package dry-run and all 16 cross-repository checks pass. CI [37567006975](https://github.com/pponce/homebridge-gDoorAndBolt-coordinator/actions/runs/37567006975) passed on implementation revision `196065e446faf972409420b32ff25a368db67f42`: Node 22/24, actual Homebridge/HAP child bridge, custom UI integration and desktop/mobile flows. The real bridge check verifies subscription inventory against an existing four-characteristic subscriber, preserved reporting/actuator sequences, and that diagnostic reads create no HAP GET. Paired-client selection/privacy is covered by synthetic unit tests; the owner capture is still needed. Version 0.4.7 is ready for maintainer publication and that diagnostic test, not a claimed Home display fix.


## Successful 0.4.7 display trials; controlled comparison 0.4.8

The owner reports Closed displayed correctly in two cycles, one captured and one without the external script. Every preceding tested version had failed on close. This makes the 0.4.7 change the main investigation lead, but the recording/timing mechanism is not established. The capture reports Homebridge 2.4.0 / HAP 2.2.2 and an existing paired subscriber, Closed publications and drained outgoing queues, with no characteristic reads during the captured cycle. Runtime upgrades are not inferred from this first version capture.

Version 0.4.8 provides authenticated process-local recording ON/OFF changes while idle, preserving the existing HomeKit connection, all report methods/order/repeats, movement, profile hashes and commissioning. Internal OFF bypasses per-event tracing/subscriber inspection; ON retains tracing and adds precise monotonic observation timestamps. A guided comparison uses boundary-only management snapshots and no HAP reads/subscriptions, no polling during each owner-operated cycle, and no hardware commands. It checks process/subscriber continuity, stops on a failed baseline or two successes, and asks for a third ON cycle only if OFF fails. Cleanup restores ON (or prints recovery instructions if a busy controller prevents restoration). The companion API document is synchronized; its runtime is unchanged.

All 129 Node tests (including comparison-script Python checks), the package dry-run, and all 16 cross-repository checks pass. CI [37572136668](https://github.com/pponce/homebridge-gDoorAndBolt-coordinator/actions/runs/37572136668) passed for source cef0c299d192ed99164575350efbc0d515643454: all 129 tests on Node 22/24, actual Homebridge 2.0.0 and 2.4.0 child bridges, custom UI IPC, and desktop/mobile browser checks. The actual Homebridge comparison kept existing synthetic subscribers through recording OFF and ON, received garage/bolt terminal events and repeats while OFF, recorded no OFF events, and preserved the expected hardware-command sequence. These are source/runtime checks, not Apple Home rendering acceptance. At release preparation, npm publication and owner installation were still pending; see the later owner update below. This is a discriminating diagnostic, not a claimed root-cause fix. Configuration UX work remains deferred.

## Owner installed 0.4.8; diagnostics retained after resolution (2026-10-06 Pacific)

The uploaded installation log shows npm accepted 0.4.8 and the metadata integrity check passed, but hb-service installation initially failed because the archive URL returned 404. The helper's metadata-only readiness check was insufficient. The owner chose to retry the named npm package directly and then confirmed installation succeeded. No comparison results have been supplied yet. Do not request another publication of 0.4.8. An archive-download verification helper was drafted locally during recovery but remains unvalidated and unpublished; this documentation update does not include that draft.

The owner plans to compare recording modes the following morning and wants the current installation to retain the successful 0.4.7-style reporting behavior overnight. Version 0.4.8 starts with recording ON; the existing --restore-recording command explicitly sets it ON while idle. No confirmation that this optional command was run is needed to retain the startup default.

Retain the general HomeKit diagnostic capability. After a root-cause fix is validated with recording OFF, a future release should default internal recording to OFF and restore that normal default after diagnostic comparisons. Until then keep the current default ON. This is a recorded follow-up requirement, not a code or installed-configuration change. The live comparison and root-cause fix remain outstanding.


## Garage-card and saved-key corrections — 0.4.12

The owner found duplicate Check & Enable navigation, misleading amber status when adding a new garage, and a Remove action that did nothing. Confirmed: card status used the global save phase, so any draft masked every garage's runtime enablement. Remove depended on native confirm; the old browser harness auto-accepted dialogs and did not model an embedded environment where they are unavailable. Discard restored the saved profile because the runtime garage had remained enabled.

Checks now expand inside cards, with only Devices/Inputs/Behavior tabs. Per-profile comparison preserves unchanged runtime card status. Removal operates immediately on the selected draft by stable ID, has no native-dialog dependency, and stages saved-profile deletion until review/save. Undoing the only new draft restores clean Save state; other edits remain pending. New-key fields precede the saved list; explicit create rejects duplicate names, replacement stays separate, and inline deletion refuses references in either saved configuration. Also corrected unused-key creation resetting commissioning; only replacement retains that pause policy. No movement engine, HomeKit publication order, diagnostic default, management API contract or admin runtime change.

Shared named deCONZ/Tailwind/Homebridge device connections are recorded as a follow-up design; the owner asked an open design question, so no configuration schema migration is bundled here. Testing targets commissioned-garage add/remove, blocked native dialogs, draft preservation, key creation/deletion with no actuation or enablement loss, and existing save failure recovery. Browser checks and actual custom UI IPC run in CI because local UI dependencies and browser executables are unavailable. Release is being validated, not yet claimed npm-published or installed.

Validation complete: all five jobs passed in CI run 37680295430 on implementation edf183c61e48a998b603d6c01989be754185f04f (147 tests on Node 22/24, actual Homebridge 2.0.0/2.4.0, actual UI server IPC, desktop Chromium and mobile WebKit). The first browser run caught an additional focus/click issue: a redundant change event on blur rebuilt garage cards between pointer-down and click. Edits now commit on input; unchanged blur events do not rebuild cards. Blank per-input timing overrides are removed on input as well. The regression fills a garage name, immediately clicks Add, removes only the new draft and verifies the original edit survives. Saved-profile deletion remains pending and is restorable with Discard.

The preview passed at https://github.com/pponce/homebridge-gDoorAndBolt-coordinator/actions/runs/37680295430 and the 0.4.12 npm dry-run includes the expected 45 source/document/example files, excluding tests and scripts. Source is ready to merge into main for the owner's SSH pull, browser-URL npm publication with ten-minute verification, then hb-service stop/add pinned 0.4.12/start. Local initial IPC was not completed because the UI dependency is absent; the actual IPC checks passed in CI. Screenshots are CI artifacts, not a claim of visual review here. Npm publication, installed Homebridge modal acceptance and physical operation remain owner-host steps; no household hardware was contacted.


## Reusable device connections in General — 0.4.13

The owner authorized the previously proposed shared setup and explicitly requested context explaining how saved connections are selected later in garage creation. General now has deCONZ, Tailwind and existing Homebridge accessory connection forms, saved-key selection/inline creation, optional confirmed Tailwind door count, usage lists and guarded removal. Each garage selects a compatible named connection in Devices/Inputs. Existing complete addresses/references are imported without touching operational profiles; catalog metadata is separate from the commissioning hash. Shared edits expand all matching endpoint uses (including virtual keypad) into a single reviewed snapshot. Separate address/key matches stay distinct. Device selection on another gateway clears pinned identity fields for rediscovery. Tailwind door labels are one-based while stored indices stay unchanged.

The API adds the optional connections catalog; resolved controller profiles remain authoritative and old declarations still validate. Administrator client support preserves the additive field, and both API documents stay identical. No movement engine, HAP publication, diagnostic defaults, source routing or live host state is changed. Validation covers legacy commissioned restart, shared edits affecting only their garages, duplicate/secret/count rejection, model migration, explicit GUI setup and cross-repository admin round-trips. Browser/actual UI IPC release checks are pending at this note.


0.4.13 validation complete: implementation c3291563c280f2213e566a01eda1243e10261361 passed all five jobs in https://github.com/pponce/homebridge-gDoorAndBolt-coordinator/actions/runs/37687401074. This includes 154 tests on Node 22/24, actual Homebridge 2.0.0/2.4.0, actual custom UI IPC and desktop Chromium/mobile WebKit. Browser flows verify import, General context, key creation, garage selectors, Door 1 labels/count bounds, metadata-only preservation, shared updates, no plaintext key in the platform config and pending-form review invalidation. The preceding full run 37687037350 also passed before the final pending-form guard. The npm dry-run includes 47 expected source/document/example files. No live hardware was contacted.

Administrator compatibility is on main at ef45ae5a9699d1b04021b785a1350e13a5e7f7ec; its 29 client/adapter/install checks pass locally and in Python 3.10/3.12 CI, and all 16 actual Node/Python cross-repository checks pass locally. The separate retained-application browser job was still installing its browser tool at this checkpoint; no new full-admin UI acceptance is claimed. Install the compatible administrator before editing 0.4.13 settings there if that administrator is already deployed. Source is ready for owner npm publication and stop/add/start installation; owner-host modal and physical acceptance are outstanding. The existing HomeKit display investigation and default full diagnostics are unchanged.


## Garage-card review route — 0.4.14 preparation

The owner renamed a garage and clicked the nearby amber Review setup button, expecting to review and save. The code routed every non-Disable card action to connection checks; these were disabled while a configuration draft existed. The distant bottom Review changes action was the only save entry. The pending-name card also masked live enablement with amber despite the name-only runtime preservation already implemented.

Edited existing cards now offer Review changes and render the shared save review inside the card. The bottom route remains and reuses the same token/panel. Reviews identify renames and clarify that Save configuration applies all pending settings, including other garages/General. Name-only edits retain enabled/disabled colors with an unsaved-changes label; faults and control-setting changes retain attention. Pending checks panels also offer the review route. No movement, reporting, diagnostic defaults, API contract or administrator changes.

All 154 local tests and JavaScript syntax checks pass. Desktop/mobile browser regression covers typing directly into the nearby card action, inline and bottom routes sharing a review, cancellation, invalidation after further edits, single apply/native save, preserved enablement, success toast and final native Save. Browser/CI validation is pending; npm publication and host acceptance are not claimed.

## Owner reporting experiments on installed 0.4.13 — 2026-10-07 Pacific

Owner output confirms coordinator 0.4.13 installed with Homebridge 2.4.0 / HAP 2.2.2. The events-only/inline experiment showed Closed in Home; subscriber inspection per publication was disabled. The subsequent subscribers-only/inline experiment also showed Closed, without new event history/timestamps. Both runs reported matching paired subscribers at their boundaries, current/target closed and locked, and empty outgoing queues afterward. These observations do not prove delivery/rendering of each individual notification or establish the root cause. Each script restored full diagnostics/inline afterward, with no polling during the owner-operated cycle.

The owner proposes testing both diagnostics off with inline publication on the same version. Agreed: run --experiment off without upgrading/restarting or leaving Home. If OFF fails, deferred publication with diagnostics off is the next prepared discriminator. If OFF succeeds, recording was not necessary for that cycle; do not claim it as the established mechanism or change startup defaults. No OFF result supplied at this checkpoint.


## Owner-requested combined startup-OFF comparison — 0.4.14

Events-only, subscribers-only and OFF/inline each showed Closed on the owner's 0.4.13 cycle, with unchanged subscriber identities at the boundaries. This does not establish a diagnostic-overhead dependency or resolve the earlier regression. The owner requested one installation combining the card/save fix and diagnostics disabled from startup, while retaining the ability to add diagnostics back later. 0.4.14 starts OFF/inline; existing guards bypass recording, subscriber inspection and diagnostic cache reads on GET/publication. Diagnostic code and authenticated re-enablement remain available. Comparison scripts restore their incoming modes; --restore-recording explicitly enables recording, and --restore-baseline selects OFF/inline. Notification methods/order/repeats, motion and bolt logic are unchanged. A restart also changes HAP connection history, so any result is evidence, not by itself a causal proof.

Validation checkpoint: all 155 local tests pass, including startup bypass and later re-enablement plus script restoration from OFF. The recovered UI-only tree passed all five CI jobs in run 37691837433 on 34cd5155370f3fd14746818baf493a1d7721babe; the combined build is awaiting CI.

Combined 0.4.14 validation complete: all five CI jobs passed in run 37692549150 on e508ce0726037240adb757f0cb7721cb3217fe5a: 155 tests on Node 22/24, actual Homebridge 2.0.0/2.4.0, UI server IPC and desktop Chromium/mobile WebKit. All 16 cross-repository checks pass locally. Matching API documentation is committed in the administrator at 952db47fd58bb725cd8648dcb1dc8490c0d68de3; no admin runtime update is needed for this diagnostic-default change. Source is ready for owner npm publication and stop/add/start installation. Owner-host Home display acceptance remains outstanding.

Setup follow-up raised by owner: discover local Homebridge/child-bridge connection candidates and PINs from Homebridge configuration, verify reachability/access mode, and retain manual entry for remote hosts. Investigate importing deCONZ gateway address and key from homebridge-deconz's persisted storage. No automatic import or credential access was implemented in 0.4.14.


## Configured connection selection — 0.4.15 preparation

The owner authorized setup simplification only through documented configuration/supported interfaces, with no patches to Homebridge or other plugins and no undocumented storage dependencies. Implemented local main/child bridge selection, private server-side PIN import after a read-only access check, and deCONZ address suggestions from documented hosts. Missing ports/PINs, unknown gateway addresses and deCONZ keys retain manual entry. List means configured, not known-running; no automatic probes occur. No controller, diagnostic default, notification or admin protocol changes. Owner installed 0.4.14 and is testing a normal indoor-button cycle with Home visible and diagnostics OFF from startup.

All 159 local tests pass. New unit checks cover PIN confidentiality, source drift, missing configuration, key reuse/conflicts and access failures. Actual UI IPC and desktop/mobile selection/import/manual-fallback checks are being validated.

0.4.15 validation complete: CI run 37693768601 passed all five jobs on e85295bc955f5c7177bbe612af211cbf53fdf015: all 159 unit tests on Node 22/24, actual Homebridge 2.0.0/2.4.0, actual UI server IPC with private PIN import and no hardware writes, desktop Chromium and mobile WebKit. Browser flows cover successful import, unavailable source, address edits detaching PIN import, deCONZ address/manual-key fallback, and draft review/save. No upstream patches or private-cache dependencies were introduced. Source is ready; npm publication and owner installation have not occurred.

Owner tested 0.4.14 after restart with diagnostics OFF from startup and reported Closed. Together with the earlier events/subscribers/OFF successes, this weakens a necessary recording-overhead explanation; failure is currently not reproducing, root cause unresolved. Keep normal use without extra cycles. On recurrence, preserve the stuck display and compare a second Apple device before refreshing. Similar reports include Homebridge issue 3751 (window-covering client connection closing mid-travel) and tuya/tuya-homebridge issue 287 (garage transition state stuck), but neither establishes this installation's cause. Local HAP publication need not use Apple's cloud; remote access involves a hub and Apple's services. Current anonymous captures do not identify the Apple device type.


## Main Debug tab — 0.4.16

The owner requested a main Debug tab immediately right of Garage doors. Implemented an on-demand snapshot, immediate HomeKit event-recording toggle and JSON report download. No polling occurs in the background, and visiting other tabs does not request diagnostics. Recording defaults remain OFF after restart. The existing authenticated idle-only recording endpoint is reused; the Debug toggle does not apply settings, reset commissioning, publish state or operate hardware. Existing experiments remain script-only. Snapshot exports explicitly allowlist state/event fields and replace controller IDs/names with numbered garages. Secrets, key references, URLs, pairing identities and raw error strings are excluded. Unknown/restarted/offline responses fail visibly rather than showing a false OFF confirmation. Download captures a fresh report; recording cannot reconstruct earlier events.

All 162 local tests pass. Actual UI IPC and desktop/mobile browser tests cover toggles, report download, unavailable/busy states, no requests before opening Debug, and preservation of unsaved garage edits. All five CI jobs passed in run 37695140948 on 58d71288de9dacd55f4b1a7382d5ee06273d9e06: 162 tests on Node 22/24, actual Homebridge 2.0.0/2.4.0, actual UI IPC, desktop Chromium and mobile WebKit. Source is ready; npm publication and installation remain separate owner steps.

The owner also confirmed opening → button stop → button close works on 0.4.14. Source comparison with the legacy controller confirms partial-travel accumulation and interruptedOpenMarginSeconds were preserved. Current UI label is Extra travel after reversal (seconds), under Behavior → Polling and timeouts, default 1 second. A button-triggered reversal estimates remaining opening as full opening duration minus accumulated opening progress plus the margin. This is not physical fully-open feedback.


Owner reversal timing observation: from physically fully open, start closing, then press once to reverse automatically upward. On installed 0.4.14, Open was declared before physical full opening despite a configured +1 second margin. The reversal branch does already model immediate automatic reopening, not stop-and-press-again. Code adds the margin to the deadline; negative values would advance Open further. Potential contributors identified, not established as this host’s cause: travel assumes equal upward/downward speed, does not use closingMs to scale partial progress, and starts upward timing before relay verification/precondition reads and the ON command. The legacy implementation has the same assumptions. Need approximate early offset and actual downward/return durations to distinguish fixed command/reversal delay from speed asymmetry. No movement algorithm or margin range changed in 0.4.16; this timing issue remains unresolved.


## Reversal timer command boundary — 0.4.17

Owner reports estimated Open about one second before physical full opening after closing-to-opening reversal, with +1 second margin. At the owner's request, start upward travel accounting only after interrupt() succeeds, including relay checks, delivery, pulse release and verification. Preserve downward progress until that completion boundary; counting the pulse/cleanup interval as downward is intentionally conservative because physical reversal time is not sensed. The existing positive margin is then added. Opening-stop behavior, closed-sensor races, failure handling, single-pulse policy, overall operation deadline and bolt authority remain unchanged. This intentionally differs from the legacy pre-dispatch upward timer; equal-speed estimation remains a limitation.

Two delayed-command regression cases failed against the old code and pass after the change, checking the complete return duration and positive margins. A failed-command case verifies no successful Open estimate or bolt lock. All 165 local tests pass. All five CI jobs passed in run 37695822293 on 0df8d0fbe8f98621274500c9b17580fc30a2b60e: 165 unit tests on Node 22/24, actual Homebridge 2.0.0/2.4.0, UI IPC and desktop/mobile browser flows. Includes the completed Debug tab and supported configured-connection selection in one owner install. No live hardware contacted; physical acceptance remains outstanding.

Owner also noticed ignored presses near Open. Source confirms deCONZ listener invalidates/rechecks its baseline whenever eligibility, mode or operation epoch changes, then InputEventGate waits the input's rearmSeconds (UI default 1.5 seconds). Presses during transition/rearm are discarded, not queued; endpoint publication can also precede completion of durable operation cleanup. UI path: Garage doors → Inputs → selected input → Rearm delay (seconds). This behavior is unchanged in the reversal-timer fix.


## Compact input editor — 0.4.18

Owner requested clear garage-opener versus relay routing labels and a compact list above one selected input's details. Inputs now renders selection buttons with name, type, route and disabled status, followed by only the selected control's settings. Selection is held by stable input ID per garage, not persisted into configuration. Add selects the new input; remove affects the selected draft and selects a remaining neighbor. Input drafts stay in the same configuration object when navigating. Physical controls precede additional relay setup. The route selector reads Control door using, with Garage opener (Tailwind/Homebridge) and Relay: configured name. No motion, keypad interruption, rearm, API or configuration schema changes. Browser regression covers switching edited inputs and adding/removing a third control on desktop/mobile. All five CI jobs passed in run 37698946893 on fde63f7c493d769c5d3ce950fa9b3a8f82eecfb2: 165 tests on Node 22/24, actual Homebridge 2.0.0/2.4.0, UI IPC and desktop Chromium/mobile WebKit. The first run caught a duplicated test declaration, corrected before passing validation. Input-screen screenshots are CI artifacts; no manual visual inspection is claimed. Source is ready; npm publication and owner installation remain separate.

Publication workflow note: owner received EOTP with masked URLs when npm inherited stdin from a bash heredoc. Future owner blocks must use a parenthesized subshell inside braces, preserving terminal stdin/stdout for npm browser authentication (browser=false). Preserve saved release artifacts and exact source revision when recovering a failed publication.


## Optional physical keypad relay interruption — 0.4.19

Owner explicitly authorized correct or incorrect PIN outcomes to stop opening/reverse closing as an optional feature, accepting reversal before the garage becomes secured. Owner confirmed Tailwind has no stop and requested excluding it. Expanded the existing interrupt policy to physical keypads only on declared compatible pulse relays. Default/drop behavior is preserved. Opt-in closed/rejected does nothing; closed/correct opens after existing checks; either outcome closes open/owned partial positions or interrupts same-keypad travel. Accepted outcomes require disarmed confirmation before requesting an interruption. UI no longer overwrites the keypad option on render; primary selection resets it to Ignore and disables stop/reverse. No virtual keypad changes or cross-source interruption.

New router-plus-real-engine/pulse tests cover both outcomes for stop, subsequent partial close, reversal, no unauthorized closed opening, no bolt after reversal, rejected cross-owner requests and disarmed confirmation. Browser checks cover opt-in persistence across input navigation/save and switching to primary disabling interruption. Validation pending; no physical hardware contacted.


## Devices and Controls mental model — 0.4.19 continuation

Owner paused the initial keypad-only change and then authorized the clearer model: Devices operate/report on one garage component; Controls request coordinated door-and-bolt operations through a chosen opener. Renamed Inputs to Controls, moved all opener-relay setup into Devices, added concise explanatory text to both tabs, and replaced motor-path language with opener/device wording. Existing Homebridge garage/bolt mappings and multiple Homebridge opener-relay mappings remain supported; Homebridge switches can separately be control sources with feedback-loop validation retained. Tailwind remains excluded from stop/reverse.

Device movement changes apply to linked toggle buttons/switches. Newly created/rerouted toggle controls take their selected device's behavior. Existing divergent saved profiles retain behavior until the device setting is edited or Apply device behavior to linked controls is used, avoiding a silent commissioning/runtime migration. Open-only/close-only controls retain directional meaning and ignore busy requests. Controls show movement behavior read-only rather than a duplicate generic selector. Keypads retain the separate PIN behavior opt-in from the earlier authorized request. Disabling device interruption clears dependent control interruption; keypad permission is not enabled automatically when device support is enabled. Internal schema identifiers are retained for compatibility.

The administrator client and legacy editor require compatibility changes so they accept/preserve relay-keypad interruption; they do not receive the new Homebridge UI layout in this change. API documents are synchronized. Validation pending.


0.4.19 validation complete: all five coordinator CI jobs passed in run 37703569747 on 5225b407e2eeab643a13eaf1373e7b4a2d6927dd: 172 tests on Node 22/24, actual Homebridge 2.0.0/2.4.0, UI IPC and desktop Chromium/mobile WebKit. Browser flows cover Devices/Controls relocation, device movement changes updating linked toggles, keypad opt-in persistence, Tailwind exclusion, selected control retained after save, and previous setup/save scenarios. Initial CI caught lost selection after save (fixed), a smoke-test port allocation collision (distinct allocations added), and a browser disabled-option assertion (now inspects the native disabled property). Screenshots are CI artifacts; manual visual review not claimed.

Admin compatibility commit 45e26c1d586bdcfa22b3b3b486485ba78ee4db6e passed all three CI jobs in run 37703172221, including legacy application/browser checks and Python 3.10/3.12 clients. Locally, 30 admin tests and all 16 actual cross-repository checks pass; API documents match. An installed administrator should receive this compatibility update before editing opted-in keypad profiles there. No npm publication, installation or physical acceptance is claimed.


0.4.20 source validation complete: [CI run 37707958298](https://github.com/pponce/homebridge-gdoor-admin-controller/actions/runs/37707958298) passed all five jobs on `c1503c3fe285a8df30efbaf0a3c02e45f43e84be`: 172 tests on Node 22/24, actual Homebridge 2.0/2.4, custom UI IPC and desktop Chromium/mobile WebKit. Package dry-run passed. This subsequent documentation-only revision preserves that implementation. npm publication, owner installation and physical acceptance remain outstanding.


## 2026-10-08 — Integrated admin history/keypad checkpoint

Recovered the existing dev checkpoint at b71f79b97ab6eb7e90d0bf1173fb41e5b57cfa0e; CI run 37721605324 passed all 80 focused tests on Node 22/24 and desktop/mobile original-UI read flows. Added private SQLite history/lockout collection, an independent durable keypad delivery ledger, bounded live event projection and debug captures, and direct adapters for the current coordinator maintenance and virtual-keypad APIs. The collector waits for discovery and queued writes at shutdown. Fourteen new history/keypad/event tests pass locally; collector and integrated-UI browser validation are queued for CI.

The owner confirmed that the old HTTP Webhooks controller integration is unnecessary in the combined plugin. Source verification confirmed both reference commits still match their repositories’ current main branches. Investigation distinguished the separate homebridge-deconz alarm PIN synchronization feature from HTTP Webhooks. A provisional UI removal that conflated them was reverted before commit; all twelve frontend assets again match the reference hashes. Do not silently drop the separate alarm feature. Its existing implementation edits another plugin’s private cache and restarts its service, so the supported replacement needs separate evaluation under the owner’s no-hacks constraint. The standalone project/services remain unchanged.

This is a development checkpoint, not a release or live cutover. Web administration remains unconnected to Homebridge startup and OFF by default. Optional setup/lifecycle, certificate/account enrollment, full save/recovery browser flows and owner installation acceptance remain outstanding. No hardware operation, npm publication or host-service change was performed.

## 2026-10-08 — Alarm PIN requirement clarified and checkpoint verified

The owner clarified that the Homebridge deCONZ PIN is the credential its existing alarm tile uses for Away/Home/Night/Disarm. Preserve selection and synchronization independently of removal of the HTTP Webhooks garage-controller dependency. The original UI remains intact, but the Node adapter is still required; see docs/web-admin-alarm-pin.md. Upstream homebridge-deconz 1.3.5 exposes a PIN through its dynamic accessory-settings API. Persistence, credential logging and recovery require validation before choosing that replacement for the standalone cache/service helper. No live configuration or alarm command was sent.

CI run 37723981636 at ee953191df7a505851e52b3d9dab994b9eecfeaf passed the expanded Node 22/24 focused tests, exact package checks and original desktop Chromium/mobile WebKit Admin/Regular read flows. Optional production setup and full write/recovery browser acceptance remain outstanding.

## 2026-10-08 — Existing controller plus optional web administration

The owner reconfirmed that the working Homebridge controller must remain the sole controller in the combined product. Updated docs/implementation-plan.md to supersede the two-product plan: reuse non-controller administration, connect it to the existing coordinator, exclude the old controller/HTTP Webhooks adapter, and preserve the standalone project separately. The later web controller panel uses existing timers/settings/APIs. Homebridge deCONZ alarm PIN synchronization remains required. No controller code, live configuration, npm publication or installed service changed.

Three substantial acceptance blocks remain before an owner-test install: optional Homebridge web-server setup/lifecycle with HTTPS/accounts/shared connections; the separate alarm PIN integration; and end-to-end save/recovery/browser plus package validation. Existing read-page browser and focused module checks do not establish a complete installable web product.


## 0.4.26 — Restart recovery and retained fault reasons (2026-10-08)

Owner requested reliable child/full Homebridge restarts, retaining enablement with the door closed, open, opening or closing. Source inspection and an isolated reproduction found startup read failures latched permanently; shutdown during an idle read could also manufacture a durable operation_interrupted fault. The owner's 0.4.25 diagnostic confirmed commissioning intact with previous_run_requires_review, but its legacy boolean journal cannot establish the original trigger.

Startup now retries the fixed connectivity/read-unavailable codes every five seconds, rechecking the journal and full hardware identity/state each time. Shutdown cancels startup/idle observation without latching a new fault; late completions cannot enable stopped/replaced entries. Successful retries start fresh listeners and normal monitoring without commands. Explicit disable, maintenance, identity conflicts, physical contradictions and ambiguous writes remain held. New durable faults retain an allowlisted original reason and timestamp; UI and diagnostic exports expose these safely.

Per the owner's clarification, interrupted requests become unknown without deleting commissioning. Non-faulted interrupted travel resumes observation, never replay. Fresh endpoint feedback restores command readiness; startup with known opening/closing remains enabled and monitors movement. Tailwind not-closed is unconfirmed, not a fabricated open estimate. An explicitly requested new primary Tailwind Close can establish closure through its normal sequence; relay toggles cannot be replayed or admitted using a lost estimate. Legacy unknown faults require one explicit recovery. See restart-recovery.md. This intentional restart-policy change supersedes the old unconditional interrupted-motion review rule.

Validation before source publication: 125 focused engine/runtime/driver/journal/input/accessory/diagnostic checks passed locally, including five-minute simulated outages and restart/cancellation races. Real Homebridge child/full-process restarts and desktop/mobile waiting/fault rendering were added to CI; those checks are pending at this checkpoint. No live hardware, installed service, npm publication or physical acceptance is claimed.


0.4.26 validation complete: all five CI jobs passed in run 37827999081 at a634c83da7be78688567dd3fa121d917456edd88: full Node 22/24 suites, actual Homebridge 2.0.0/2.4.0 child/full-process restarts with loopback devices, real UI server IPC and desktop Chromium/mobile WebKit configuration and web-administration flows. The 16 unmodified Python/Node cross-repository checks pass against the archived administrator client; the exact v1 contract remains unchanged unless a client explicitly requests X-Coordinator-Status: detailed. The plugin UI opts in. No separate administrator update is required.

The final follow-up also covers an upstream read disconnect arriving during active-command shutdown, preserving interrupted intent without manufacturing a fault. Existing ambiguous-write and physical-conflict holds are unchanged. Source is ready for owner npm publication and the pinned stop/add/start update; installed-host and physical acceptance remain outstanding. The release notes and updater are documentation/owner-workflow follow-ups to the validated runtime.
# 2026-10-10 — External remote closure target reconciliation (source candidate)

Reviewed main at `086674fa2972b917321f8400f4cd036e32ee302f` (0.4.39).
After a completed coordinated opening, an OEM remote can close the door directly.
Tailwind's local closed sensor lets idle observation set phase Closed and request
the existing observed-close bolt work, but the old implementation retained target
Open. During that bolt operation, the HomeKit preparation mapping explicitly
reported Opening; afterward it reported Current Closed / Target Open and suppressed
the terminal notification sequence. This reproduces a concrete state mismatch;
the exact Apple Home display and physical bolt position still require live evidence.

The reviewed legacy controller already published matching current/target pairs
from its idle observation path; this restores that reporting parity. Idle
observation now reconciles target alongside known endpoints or explicit
movement direction. Tailwind not-closed remains insufficient to infer direction
or full opening. No adapters, input routing, timers, actuator sequences, HAP
notification policy, automatic-bolt admission, manual-unlock override or restart
recovery policy changed. A new command admitted during an outstanding observation
still waits for that observation before publishing its new intent.

Five regression cases failed against unmodified main. With the correction, 151
focused engine, accessory, input, interruption, runtime, restart, driver, pulse,
live-input and HomeKit-reporting checks passed. Coverage includes a one-minute
open dwell, external closure with and without automatic bolting, no added motor
command, next-operation routes, manual unlock, sensor direction and a concurrent
new opening request. Synthetic checks are not physical acceptance. This is a
source candidate only; version remains 0.4.39 and no npm release, installation or
live garage command was performed.

## 0.4.41 Tailwind troubleshooting and fault observation

Implemented admin Controller troubleshooting with live Tailwind lockout/disabled status, explicit Restart Tailwind, and read-only Check state now. Optional Tailwind Lockout contact sensor (1 = lockout) and momentary Restart Tailwind switch default off. Restart uses documented local protocol 0.2 reboot, once, with idle admission, shared-device feedback invalidation, a ten-second settling hold and thirty-second duplicate cooldown. No reset is triggered automatically by fault observation.

Fault monitoring continues without actuator commands. Stable closed feedback can publish Closed/Closed while independent control holds remain. Only failed close outcomes and a cleared door-blocked condition resolve automatically at stable closed; opening failures, ambiguous writes, identity/bolt/storage faults remain held. Recovery does not enqueue automatic bolting and preserves manual unlock. Existing same-input interruption rules and routes remain unchanged.

Unconfirmed position after timeout retains the existing HomeKit communication-error presentation pending discussion of Open versus Stopped and inferred obstruction. No timeout is represented as proof of an infrared beam event. Added fields are excluded from the legacy management status projection.

Validation: 132 focused local tests plus 12 diagnostic tests passed. Node 22/24 full-suite checks and Homebridge 2.0/2.4 checks passed the preceding candidate. Final release-revision CI, including desktop/mobile troubleshooting and momentary-switch checks, is required before merge. Local dependency download is denied and local Playwright browsers are absent. No npm publication, installation or physical testing performed. Owner updater scripts/update-owner-0.4.41.sh retains pinned-source checks, npm verification and stop/add/start ordering.

## 0.4.42 Complete troubleshooting state view

Added a read-only publisher snapshot to the bundled admin view and live grouped status rows for sensor feedback, controller intent, estimates, holds, recovery, Tailwind flags, input listeners and motor workers. The page reports sample age and unknown/unavailable values explicitly. Native Tailwind HomeKit and beam status remain unavailable; no UI claim invents these signals. HomeKit values are the plugin's committed report, not evidence of Apple Home delivery/rendering.

Owner subsequently authorized a physical button/keypad exception for pulse motor routes while Tailwind lockout alone is active, and inferred-obstruction reporting. Idle startup/observation retain lockout independently; primary routes still hold. Disabled/obstruction and other safety faults retain their guards. After a movement/lockout fault, only fresh stable closed feedback permits a new explicit physical recovery; no uncertain-direction pulse is introduced. Faulted not-closed feedback publishes display-only Open/Open with inferred obstruction, without changing internal fault/target/position or allowing bolting. Stable closure clears the inference; independent lockout/hard holds remain. Exact Apple Home rendering and live hardware behavior are unverified. Browser coverage includes live status and preservation of manual-unlock state and unsaved timing edits; focused publisher/runtime tests verify no hardware reads or writes from status inspection. Release requires all five CI checks before main advances.

Detailed scenario/admission/display/recovery rules are documented in [garage recovery](garage-recovery.md), away from the README. This includes known evidence limits, exact auto-clear versus explicit-recovery fault sets, physical-route exceptions and Apple Home rendering uncertainty.
