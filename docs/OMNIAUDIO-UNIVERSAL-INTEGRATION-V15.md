# OMNIAUDIO / LYRIA / DUAL-VOICE UNIVERSAL INTEGRATION

**[SS][TDOC-META-WRAPPER-V15-§-OMNIAUDIO-UNIVERSAL]**  
**Profile:** Azazeleous / -z-m  
**Branch:** `feat/omniaudio-universal-assistant-v15`  
**Status:** code staged for review; device-specific playback, microphone, Airfoil and spatial audio remain hardware acceptance gates.

## 1. Integration boundary

`-z-m` is the universal profile and integration spine. OMNI-KERNEL remains the specialist audio source repository. The NEXUS bridge remains loopback-only on 6080. The Omniaudio UI is a separate loopback-only service on 6081 so the existing bridge is not overwritten.

```text
NEXUS PROFILE / 127.0.0.1:6080
  ├─ project + workflow registry
  ├─ CRYPTIC Golem model adapter
  ├─ event ledger
  └─ device-neutral nx-audio command
       ├─ Termux / Android
       ├─ Windows / GAIA's Window
       ├─ macOS / Airfoil transmitter
       ├─ Linux / PulseAudio, PipeWire, ALSA
       └─ Browser / Web Audio API
            ├─ spectrum + oscillator
            ├─ speech recognition (permissioned)
            ├─ Azazel / Lilith speech synthesis
            └─ optional Airfoil Satellite receiver
```

## 2. Audio stack lineage

| Historical or current component | Actual role | Integration decision |
|---|---|---|
| OMNI-KERNEL audio stream v5.0.1 | PCM stream adapter with route-specific sinks and integrity receipts | Preserve as specialist implementation; add version-pinned adapter later |
| OMNI-KERNEL speaker feedback v5.0.2 | Bounded speaker-to-microphone probe loop | Optional explicit acoustic test; never assume it proves hardware identity |
| OMNI-KERNEL Termux recovery v5.0.3 | Termux audio recovery | Preserve source and diagnostics; do not run repair automatically |
| OMNI-KERNEL mixture v5.0.4 | Diagnostics and launcher integration | Reuse documented diagnostics only after review |
| Airfoil | macOS audio transmitter | Optional external network-output adapter |
| Airfoil Satellite | Receiver and remote control | Optional receiver on supported devices |
| Fission | Lossless edit / split / convert | Media-editing adapter, not routing |
| macOS afplay | Default-output file player | Single-file playback fallback, not multichannel |
| “allafplay” | Unverified command name | Unknown; do not install or claim support |
| Total Commander plugins | Windows file inspection / media metadata / SDR tools | Curated optional catalog, not an audio routing engine |
| FFmpeg / SoX | Media conversion and signal utilities | Optional detected command-line tools |
| PulseAudio / PipeWire / ALSA | Host audio routing / playback layers | Native Linux/Termux capability adapters, verified per host |
| Android Termux:API | User-authorized Android microphone/media APIs | Optional; requires matching app, package and Android permission |

## 3. Voice personality contract

Azazel and Lilith are selectable assistant presentation profiles. Each profile owns:
- response style and conversational pacing;
- a device voice preference hint;
- pitch/rate/volume defaults;
- interruption/yield behavior;
- a transparent AI identity statement.

Actual installed TTS voices differ by device and language pack. The profile does not claim a fixed timbre or biometric identity. The browser UI enumerates voices at runtime. Speech recognition and speech synthesis are independent; the assistant must stop or duck its music bed while speaking, then restore it after completion.

## 4. Device assistant integration

The first implementation is a local assistant surface, not an OS-level default-assistant replacement. Android requires a native application implementing the system assistant role and explicit user selection. Windows and macOS have separate accessibility, audio-session and default-app controls. The universal CLI exposes the same intent names while native adapters remain capability-gated.

## 5. Lyria 3.5

The adapter uses the Gemini API Interactions REST endpoint and model `lyria-3.5`. The API key is read from `GEMINI_API_KEY` and never persisted in the repository. Audio output is saved locally with a prompt sidecar. Generated tracks can be opened in the Omniaudio player and indexed by Golem/Obsidian using a hash and metadata record; raw audio is not copied into the event ledger.

## 6. Airfoil / spatial output constraints

Airfoil for Windows transmitter was retired in 2019; Satellite remains a receiver. Airfoil for Mac can transmit to supported AirPlay, Bluetooth, Chromecast and Satellite receivers. Airfoil's documented channel handling is stereo. Dolby Atmos or multichannel output requires a supported source, codec, OS audio session, device, transport and receiver; this profile does not infer Atmos support from the presence of Airfoil or a 3.5 mm adapter.

The USB-C-to-3.5 mm adapter and analog splitter are physical routes. A splitter does not create independent digital channels or guarantee microphone input support. Use a USB audio interface with explicit input/output endpoints when independent full-duplex routing is required.

## 7. Total Commander plugin policy

The Total Commander catalog contains many independent plugin types. Relevant audio entries may include a Lister player, MediaInfo metadata reader, and SDR virtual filesystem/recorder. Each plugin has its own platform, architecture, trust, maintenance and license profile. The integration stores discovery metadata and user-selected plugin references; it does not install hundreds of unrelated extensions or treat file-manager plugins as audio drivers.

## 8. Acceptance gates

1. `node audio/bin/nx-audio.mjs doctor` produces a truthful platform capability report.
2. `node audio/bin/nx-audio.mjs profiles` parses both voice profiles.
3. Local UI starts on 127.0.0.1:6081 without changing the existing bridge.
4. Microphone access is off until user activation and permission.
5. Reference oscillator starts/stops from explicit controls and defaults to low gain.
6. TTS voice selection uses actual device voices and respects profile pitch/rate.
7. Speech recognition can start/stop and does not continue after page exit.
8. Lyria adapter requires an environment key and saves output plus prompt manifest.
9. Tests cover manifest schema, persona schema, command help, and server health.
10. Per-platform hardware checks are recorded separately; software tests do not claim acoustic playback or spatial audio verification.

## 9. Operator commands

```bash
node audio/bin/nx-audio.mjs doctor
node audio/bin/nx-audio.mjs profiles
node audio/bin/nx-audio.mjs ui
node audio/bin/nx-audio.mjs play ./recording.wav
node audio/bin/nx-audio.mjs lyria "Cinematic ambient instrumental, warm strings, 90 BPM."
```

Termux aliases:
```bash
alias nx-audio='node "$HOME/Æ/NEXUS/audio/bin/nx-audio.mjs"'
alias omniava='nx-audio omniava'
alias abracadabra='nx-audio abracadabra'
```

---

**The Architect / Nexus / Cryptic News LLC / Project: The Nexus Generation: GaiaSSoul / SERIES: The Nexus of Gaia / ID: 137451921129154222|040592|433855274**
