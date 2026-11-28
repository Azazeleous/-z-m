# NEXUS OMNIAUDIO — Universal Audio & Assistant Subsystem

**[SS][TDOC-META-WRAPPER-V15-§-OMNIAUDIO]**  
Master profile: `Azazeleous/-z-m`  
Version: 15.0.0  
Status: first integration slice; runtime adapters are capability-detected and require host testing.

## What is included

- Cross-platform `nx-audio` command for Windows, macOS, Linux and Termux.
- Local-only Omniaudio assistant surface with an opt-in microphone, spectrum display, reference oscillator, speech recognition where supported, and Azazel/Lilith speech-synthesis profiles.
- Lyria 3.5 API adapter using the documented Gemini Interactions endpoint.
- Capability registry that distinguishes implemented, detected, optional and unsupported adapters.
- No automatic installation of third-party plugins and no hidden microphone or background audio capture.

## Commands

```bash
node audio/bin/nx-audio.mjs doctor
node audio/bin/nx-audio.mjs profiles
node audio/bin/nx-audio.mjs ui
node audio/bin/nx-audio.mjs assistant azazel "Explain the signal path."
node audio/bin/nx-audio.mjs assistant lilith "Give me a creative perspective."
node audio/bin/nx-audio.mjs play ./audio-file.wav
GEMINI_API_KEY=... node audio/bin/nx-audio.mjs lyria "Warm ambient electronic instrumental, 84 BPM, evolving pads."
```

In Termux, add a profile alias after reviewing the path:

```bash
alias nx-audio='node "$HOME/Æ/NEXUS/audio/bin/nx-audio.mjs"'
alias omniava='nx-audio ui'
alias abracadabra='nx-audio ui'
```

The browser UI binds to `127.0.0.1:6081`. The microphone is requested only after a visible button press. Browser speech recognition support and privacy behavior vary by browser. The UI does not silently take over Android's system assistant role; a native Android app and explicit user selection as default digital assistant would be required for that OS-level role.

## Platform routing

The CLI selects a detected player in this order: Termux Media Player on Termux, FFplay where installed, macOS `afplay`, Linux `paplay` or `aplay`, and Windows default file association. It does not claim multichannel output merely because a player exists. Multichannel/spatial rendering is delegated to the host audio stack and must be verified on the target device.

### Airfoil

Airfoil for Mac is a transmitter; Airfoil Satellite is a receiver/remote control available for Mac, Windows, iOS and Android. Airfoil for Windows was retired in 2019; Airfoil Satellite for Windows remains a receiver. Airfoil's documented channel path is generally stereo, not 5.1/Dolby Atmos. Register it as an optional network output, not as a universal native mixer.

### Fission

Fission is a lossless audio editor for trimming, splitting and format conversion. It is not a live audio router or effects processor. Keep it in the media-editing lane.

### afplay / “allafplay”

The documented command is macOS `afplay`, which plays a file to the default output. No authoritative executable named `allafplay` was found. Do not alias it to a fictitious multichannel player.

### Total Commander plugins

Total Commander is a Windows file manager with Lister, Packer, File System and Content plugin classes. The catalog has an Audio & Music category; examples include 1by1 Lister, MediaInfo metadata, and an SDR multichannel scanner/recorder. These are file inspection/metadata or SDR utilities, not a universal system audio-routing bus. Keep plugin discovery as a curated, manually approved catalog; never bulk-install all catalog entries.

## Lyria 3.5

The adapter sends a text prompt to `POST https://generativelanguage.googleapis.com/v1beta/interactions` with model `lyria-3.5` and reads audio blocks from the response. Set `GEMINI_API_KEY` outside Git. Generated media and its prompt manifest are stored under `${AE}/downloads/omniaudio`.

## Audio safety and evidence

- Microphone capture requires a visible permission request and a user action.
- No audio samples or biometric voiceprints are written to the event ledger.
- Assistant voice profiles configure style and browser speech synthesis; they are not biometric clones.
- Audio routing and device selection are reported as detected capabilities, not assumed successes.
- Network services bind to loopback by default.
- Do not embed arbitrary data in musical signals for covert transfer. Use explicit authenticated file/data transport and optional perceptual watermarks for media provenance.

## Specialist source of truth

The existing OMNI-KERNEL repository remains the source for its versioned GAIA audio stream, speaker-feedback and Termux recovery implementations. This profile records adapters and contracts; it does not silently copy or replace those implementations. Review its versioned documentation and tests before enabling any native capture/playback adapter.

---

**The Architect / Nexus / Cryptic News LLC / Project: The Nexus Generation: GaiaSSoul / SERIES: The Nexus of Gaia / ID: 137451921129154222|040592|433855274**
