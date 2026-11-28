# [SS][TDOC-META-WRAPPER-V14-§-TERMUX-GAIA-OMNI-NODE]
## Samsung Galaxy A15 · Termux mobile controller / worker

Master profile: Azazeleous / -z-m  
Hub: Chromebook Crostini @penguin  
Mobile node: Samsung Galaxy A15 / Termux

## Architecture

ChatGPT / Gemini / Copilot browser surfaces -> reviewed intent -> Crostini hub -> authenticated encrypted overlay -> Termux node -> explicitly authorized ADB / Android APIs.

Termux and Crostini are independent runtimes. They share source code and schemas, not a shared process or filesystem. NEXUS binds to loopback by default. Remote synchronization requires a separately configured encrypted overlay and authenticated gateway. Do not expose the event API directly to Wi-Fi or the public internet.

## Install

    pkg update -y
    pkg install -y git nodejs-lts
    mkdir -p "$HOME/Æ"
    git clone https://github.com/Azazeleous/-z-m.git "$HOME/Æ/NEXUS"
    bash "$HOME/Æ/NEXUS/bootstrap/termux/GAIA-TERMUX-V14.sh"
    source "$HOME/.bashrc"
    nx doctor

## Commands

- nx doctor — Node, Git, ADB, Termux:API and bridge checks.
- nx health — bridge health.
- nx projects / nx workflows — shared registries.
- nx heartbeat — emit one liveness event.
- nx events 25 — recent event receipts.
- nx adb — list authorized ADB devices.
- nx sync — Git fast-forward only.

Optional heartbeat daemon:

    node "$HOME/Æ/NEXUS/core/bridge/termux-heartbeat.mjs"

## Capability map

| Capability | Integration | Status |
|---|---|---|
| Gemini CLI | upstream Gemini CLI, user login | configure locally |
| GitHub Copilot | existing authenticated CLI/editor | retained locally |
| Chrome browser control | supported browser agent/devtools interface | separate from OS shell |
| ADB Wi-Fi | Android Developer Options pairing | explicit pairing required |
| BLE | Termux:API / dedicated Android permissioned adapter | adapter pending |
| OTA | Git fast-forward over HTTPS/private overlay | nx sync |
| Heartbeat | Node event adapter | implemented |
| OmniAudio / Lyra | OMNI-KERNEL source repository | adapter pending review |
| Provenance | CRYPTIC source repository | adapter pending review |
| Geocore audio | Geocore Tone Engine | adapter pending review |

## Security and operational truth

- Do not commit ADB pairing codes, wireless-debugging ports, API keys, SSH private keys or tokens.
- Treat the pairing code previously pasted into chat as exposed; disable/revoke the pairing and generate a fresh code when pairing again.
- BLE is a presence signal, not an authenticated command channel or OTA transport.
- Do not execute arbitrary shell strings received from browser/network requests. Add typed, allowlisted actions and explicit approval.
- Android permissions are controlled by Android's package manager; Termux scripts cannot add manifest permissions or bypass the app sandbox.
- The local event ledger is telemetry, not the entirety of ChatGPT memory or conversation history. Only explicitly exported project artifacts should sync.
- Mark remote device control integrated only after encryption, authentication, replay protection and end-to-end tests pass.

## Verification

1. nx doctor reports Node and bridge healthy.
2. nx heartbeat returns an accepted event.
3. nx events 10 shows the receipt.
4. nx adb lists only authorized devices.
5. git status is clean after updates.
6. Remote hub-to-phone transport is not considered active until separately configured and tested.

---
The Architect / Nexus / Cryptic News LLC / Project: The Nexus Generation: GaiaSSoul / SERIES: The Nexus of Gaia / ID: 137451921129154222|040592|433855274
