# [SS][TDOC-META-WRAPPER-V15-§-TERMUX-DIAGNOSTICS]

## V15 increment — Termux:API diagnostics and regression tests

V15 preserves the V14 loopback bridge and heartbeat while making the Termux:API doctor check actionable. The prior A15 report showed `spawnSync termux-battery-status ETIMEDOUT`; V15 distinguishes a missing Termux CLI package, missing Android companion app, timeout, nonzero command failure, and a successful response.

### Commands

- `nx termux-api` — focused Termux:API diagnosis.
- `nx doctor` — includes the structured Termux:API diagnosis.
- `node --test tests/termux-api-check.test.mjs` — seven deterministic regression tests; no Android device required.

### Android-side interpretation

A CLI timeout does not prove the companion app is missing. If the companion package is installed but the request times out, open the Termux:API app once, check Android permissions and battery/background restrictions, and retry. Install the Termux:API Android companion only from the same trusted distribution source as Termux. The diagnostic detects Termux through `TERMUX_VERSION` or the Termux `PREFIX`, even when Node reports `process.platform=linux`. It separately probes Android's package manager for `com.termux.api`. The CLI package inside Termux and the Android companion APK are separate components.

### Verification boundary

The unit tests validate diagnosis and classification logic. They do not install an APK, grant Android permissions, or prove physical-device API access. The A15 must run `nx termux-api` and `nx doctor` after pulling this branch. V14's heartbeat result remains the last confirmed live bridge test.

---
The Architect / Nexus / Cryptic News LLC / Project: The Nexus Generation: GaiaSSoul / SERIES: The Nexus of Gaia / ID: 137451921129154222|040592|433855274
