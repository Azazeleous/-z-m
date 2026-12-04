# Recovered AZAZEL Command and File Catalog

This is a provenance-aware catalog assembled from the January-era Termux terminal listing, the recovered eternal_history records, and the Termux Genesis package. A listed name means it was observed; it does not prove that its original bytes are currently available or that the command is safe to execute.

## Profile and startup files

- ~/.bashrc — historical NEXUS PRIME / AZAZEL / AETHER interactive profile.
- ~/.bash_aliases — captured by the historical dotfile-vault routine.
- Æ/config/env.sh — restored Genesis-era Bash environment loader.
- Æ/profiles/azazel/bash.rc — compatibility symlink to the repository profile.
- Æ/bin/gemini — managed entry point; preserves an existing executable or delegates to an independently installed Gemini CLI.
- ~/.active_profile — selects AZAZEL by default.
- ~/.aether_profile — captured by the historical dotfile-vault routine.
- ~/.eternal_history — captured by the historical dotfile-vault routine.
- ~/Æ/diary/azazel/eternal_history.log — long-lived history destination in the recovered profile.
- ~/.termux/boot/, ~/.shortcuts/, ~/.shortcuts/tasks/, ~/.termux/tasker/ — known Termux startup/task integration locations from the wider project history; their January contents are not present in the current screenshot.

## Historical command vocabulary

| Group | Observed names |
|---|---|
| Profile / orchestration | azazel, gaia, gaia-env, gaia-remote, nexus, nexus.sh, gaia.sh, gaia_nexus.sh, nexusctl, nexusctl start, resonance, kairo, pickle |
| AI / CLI | aichat, ask, shell, explain, code, chat, gemini, gemini-local, AZAZELSCLI, AZAZELSCLI-gemini, AZAZELSCLI_gemini, AZAZELSCLI_gmni, Azazelscli |
| Recovery / bootstrap | repair_azazel_env.sh, restore_godmode.sh, force_bootstrap.sh, bootstrap_pathwins_and_netops.sh, path_wins_audit.sh, enforce_nexus.js |
| Nexus / services | nexus_core, nexus_core.sh, nexusctl, gaia-remote, gaia-usb-sync, hpaio-full-clone, hpaio-mirror, hpaio-sync, ssh_hpaio.sh |
| Media / sensors | omniaudio, audiophile, airfoil, ble.js, redis.js, automation.js, sync.js, llm_services.py |
| Utility / local UI | apocrypha, remedy, godmode, nexus-index, nexus-repair, nexus-sentinelctl, nexus-catalog, nexus-audio, nexus-voice, nexus-say, wolframscript |

The Genesis-era profile aliases were: ask=aichat, shell=aichat -r shell, explain=aichat -r explain-shell, code=aichat --code, chat=aichat -s, gemini-local=gemini --mode=browser-local, plus godmode, azazel, apocrypha, remedy, and audiophile.

## Portable commands added for penguin

- nx doctor / nx status — inspect Node, Git origin, profile, hook, and bridge health.
- nx configure — re-run the idempotent local profile and hook reconciler.
- nx backup — create a redacted profile archive plus a SHA-256 inventory of the Æ tree.
- nx backup --include-history — opt in to redacted command-history capture; review the privacy risk first.
- nx sync — require a clean worktree and canonical origin, then perform a fast-forward-only pull and reconcile configuration.
- nx start / nexusctl start — explicitly start the local NEXUS bridge on loopback.
- azazel-backup — direct wrapper for the local backup utility.

These are the reconstructed penguin command entry points. Historical names whose original source bodies were not recovered remain catalog-only and are not aliased to guessed implementations.

## Observed ~/Æ directory structure

    Æ/
    ├── archive/
    ├── artifacts/                 Historical dotfile snapshots were targeted here
    ├── autonomous/
    ├── bin/
    ├── build/
    ├── cloud/
    ├── config/
    ├── data/
    ├── Desktop/
    ├── diary/azazel/
    ├── docs/
    ├── downloads/
    ├── logs/
    ├── memory/
    ├── nexus/
    ├── projects/
    ├── profiles/azazel/
    ├── remedy/
    ├── service/
    ├── system/
    ├── tmp/
    └── ui/

The January screenshot also showed a literal $Æ entry at both $HOME and within $HOME/Æ. It is preserved as an observed artifact; this catalog does not rename or delete it.

## January screenshot — ~/Æ/autonomous filenames

    # → create 'gaia-test' with a short description [CRLF-corrupted filename]
    enhanced_termux_wolfram.sh
    gaia_command_descriptions.txt
    generated/
    migrate_to_gaia.sh
    netpolicy.yml
    nexus-env-gaia-vΘ.sh
    nexus_termux_net_harmonize.sh
    patch_20260120_archon_update.run.sh
    patch_20260120_deep_research.run.sh
    setup_secstack_gemini_ext.sh
    start-x11.sh
    tdoc-9912.run.sh
    tdoc-9913.run.sh
    tdoc-9921.run.sh
    tdoc-9923.run.sh
    tdoc-9924.run.sh
    tdoc-9924.run.sh.bak.20260120_211047
    tdoc-9925.run.sh
    tdoc-9926.run.sh
    tdoc-9927.run.sh
    tdoc-9929.run.sh
    tdoc-9930.run.sh
    tdoc-9931.run.sh
    tdoc-9950.run.sh
    tdoc-9952.run.sh
    tdoc-OMNIAUDIO-TERMUX-001.run.sh
    tdoc-ae-fix-0086.run.sh
    tdoc-android-wolfram-enhance-patch-0001.run.sh
    tdoc-android-wolfram-enhance.sh
    tdoc-android-wolfram-enhance.sh.bak.20260120_130128
    tdoc-architect-gaia-bridge-v1.sh
    tdoc-architect-gemini-cloud-memory-v2.sh
    tdoc-architect-gemini-cloud-memory-v2b.sh
    tdoc-architect-gemini-integrator-final.sh
    tdoc-architect-gemini-integrator-patch.sh
    tdoc-architect-gemini-integrator-patch2.sh
    tdoc-architect-gemini-integrator-patch3.sh
    tdoc-architect-gemini-integrator.sh
    tdoc-architect-shell-v1.sh
    tdoc-architect-shell-v2.sh
    tdoc-clean-termux-env-setup-v2.sh
    tdoc-clean-termux-env-setup-v3.sh
    tdoc-clean-termux-env-setup.sh
    tdoc-cloud-hybrid-sync-daemon-v1.sh
    tdoc-gae-sched-0001.sh
    tdoc-gaia-architect-0001.sh
    tdoc-gaia-autonomous-updater-002.run.sh
    tdoc-gaia-cli-0001.sh
    tdoc-gaia-cli-reindexer-v2.sh
    tdoc-gaia-cli-reindexer-v3.sh
    tdoc-gaia-cli-template-gen.sh
    tdoc-gaia-cloud-mount-v2.sh
    tdoc-gaia-cloud-mount-v3.sh
    tdoc-gaia-cloud-watch-v1.sh
    tdoc-gaia-env-cleanup-v1.sh
    tdoc-gaia-fs-categorize-v1.sh
    tdoc-gaia-handoff-0001.run.sh
    tdoc-gaia-index-rebuild-v4.sh
    tdoc-gaia-index-rebuild-v5.sh
    tdoc-gaia-ingest-docs-001.run.sh
    tdoc-gaia-llm-bridge.sh
    tdoc-gaia-llm.sh
    tdoc-gaia-mcp-purge-0001.sh
    tdoc-gaia-memlink-bridge-v1.sh
    tdoc-gaia-mobile-sentinel-0001.py
    tdoc-gaia-neored-ids-0001.sh
    tdoc-gaia-netinit-0001.sh
    tdoc-gaia-nexus-vΘ.manifest.json
    tdoc-gaia-patch-engine-0001.run.sh
    tdoc-gaia-policy-gate-0001.run.sh
    tdoc-gaia-recall-indexer.sh
    tdoc-gaia-runit-setup-0002.sh
    tdoc-gaia-sense-v1.sh
    tdoc-gaia-sense-v2.sh
    tdoc-gaia-tshark-massscan-0001.sh
    tdoc-gaia-x11-builder-0001.sh
    tdoc-gaia-x11-builder-sentinel-0001.sh
    tdoc-gaia-x11-builder-verified-0001.sh
    tdoc-helios-core-001.boot.sh
    tdoc-helios-nrt-001.sh
    tdoc-helios-omega-001.sh
    tdoc-helios-omega-continuum-001.sh
    tdoc-helios-sigma-001.sh
    tdoc-ingest-contract-0001.sh
    tdoc-net-baseline-termux-0001.run.sh
    tdoc-net-baseline-termux-0002.run.sh
    tdoc-onedrive-migration-v1.sh
    tdoc-termux-baseline-audit-0002.run.sh
    tdoc-termux-bootchain-0001.run.sh
    tdoc-termux-dir-restructure-v1.sh
    tdoc-unnamed.sh
    tdoc-win-nexus-0004d.ps1
    tdoc-win-nexus-0004d.run.ps1
    tdoc-Ω-gaia-syncfabric-0001.sh
    usb_monitor.sh
    ~_AE_Æ_autonomous_tdoc-gaia-cloud-merge-daemon.sh
    Æ§S.aether-sanitize.tdoc-9903.sh
    Æ§S.azazel-ledger.tdoc-9901.sh
    Æ§S.termux-dropin.tdoc-9902.sh
    Æ§S.termux-x11-xfce.tdoc-9904.sh

## Provenance / recovery status

- Observed in current chat: the January ls output and the live prompt/error output.
- Recovered from project/library history: eternal_history.log, eternal_history(1).log, and Tdoc-termux-gemini-genesis-0000§.pdf.
- Metadata only: HOME.Æ.20260127_080615-COPY.dmg with the digest documented in AZAZEL_ERA_RECOVERY_AND_PENGUIN.md.
- Additional recovered source artifact: NEXUS-Termux-Node-Recovery-v5.1.sh (6,188 bytes; SHA-256 54ffcd56a0305e8503f4d164a365de06f9dcb3797ff0e5950df2c48c7caf8346). It is Termux-specific native Node/NVM startup repair; preserve it as legacy source and do not run it in Crostini.
- Dynamic project pointer: Nexus-Gaia-Dynamic-Evolving-Runtime.html (2,238,246 bytes; SHA-256 bbba0a9bb96fd15a7cb5c659d043e6afa485c22a5979e9191fcdc954cb8ebad4) appears in the 407-source offline explorer manifest, but its payload is not currently accessible here.
- Name observed, source body not recovered: repair_azazel_env.sh, restore_godmode.sh, force_bootstrap.sh, AZAZELSCLI*, and many other listed commands.
- Not safe to infer: a filename is not proof of function, executable validity, dependency state, or permission to run. Recover the original bytes and validate them before promoting them into the active penguin PATH.

---
The Architect / Nexus / Cryptic News LLC / Project: The Nexus Generation: GaiaSSoul / SERIES: The Nexus of Gaia / ID: 137451921129154222|040592|433855274
