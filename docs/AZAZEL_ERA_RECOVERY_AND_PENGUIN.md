# AZAZEL Era Recovery — Chromebook Crostini / penguin

**[SS][TDOC-UNIVERSAL-TEMPLATE-vFINAL]**  
**Master repository:** Azazeleous/-z-m  
**Target:** Chromebook Crostini Linux container (penguin)  
**Status:** reconstructed profile and bootstrap proposal; physical Chromebook execution remains an operator-side verification gate.

## What was recovered

The historical record identifies an AZAZEL / AETHER shell profile and a Termux Genesis package. The profile lineage includes:

- ~/.bashrc, ~/.bash_aliases, ~/.active_profile, ~/.aether_profile, and ~/.eternal_history.
- The historical dotfile-vault routine copied those five files into $HOME/Æ/artifacts/dotfiles_YYYYMMDD_HHMMSS/ and optionally passed each copy to $AE/bin/chronicler with the SYS_CONFIG_BACKUP label.
- The AZAZEL prompt used the ⚛ AZAZEL[working-directory]:λ form, an active-profile file, a long-lived history file, and aliases for Aichat, Gemini, Godmode, Azazel, Apocrypha, Remedy, and Audiophile.
- The Genesis package created Æ/bin, Æ/autonomous, Æ/config, Æ/profiles/azazel, and Æ/logs; it wrapped the working-era @mmmbuto/gemini-cli-termux bundle as Æ/bin/gemini and provided an azazel profile launcher.
- The January-era visible Termux inventory included a large Æ/autonomous script collection, Æ§S.* scripts, TDOC runbooks, and GAIA/NEXUS service tools. The exact observed names are catalogued in RECOVERED_AZAZEL_COMMAND_CATALOG.md.

## Backup record — metadata found, bytes not recovered here

An offline assimilation catalog records an archive named HOME.Æ.20260127_080615-COPY.dmg, size 168,460,288 bytes, SHA-256:

c6269921b924089ef5f5ecafe881b90c799e4e60c0e5a9baac8762ddc2ffa100

The catalog classifies it as a mounted project attachment but does not include the archive payload. The raw DMG was not present among the files available to this integration pass, so this repository does not claim that the archive has been restored or verified. If the original bytes are recovered, verify the digest before extraction and stage the contents in quarantine first.

The command-history record documents the dotfile-vault routine, but it does not prove that a particular dotfiles_* output directory still exists. repair_azazel_env.sh and restore_godmode.sh appear in command history and audit output; their original script bodies were not recovered, so they are catalogued as missing source rather than recreated from their names.

## Dynamic project archive pointer

The available GAIA-Assimilation-407-Offline-Explorer.html is an offline inventory/index, not a complete restoration of its referenced payloads. Its source manifest identifies Nexus-Gaia-Dynamic-Evolving-Runtime.html (2,238,246 bytes; SHA-256 bbba0a9bb96fd15a7cb5c659d043e6afa485c22a5979e9191fcdc954cb8ebad4), Nexus-Spine-True-Api-Calls-Fixed.html (46,045 bytes; SHA-256 720d2d46fe95953b3ffc2798a59fc0205f014b2f03d82e2eabad6ede02e66ab2), and Memory Fabric Kronosphere (2).html (21,602 bytes; SHA-256 36d86e28f17c456ffaf7209dd2576e04d6b485da57296ae5fd0100fd046dc31f). These are catalogued as mounted project attachments with contents not published in the accessible index. The index also marks many of its 407 URL records as unrecovered, unassessed, and not publishable. Treat it as a recovery map; do not treat those names as available source code or execute unverified payloads.

## Chromebook / penguin mapping

| Historical Termux concept | penguin implementation |
|---|---|
| $HOME/Æ | $HOME/Æ (same Unicode directory name) |
| $AE/bin and $AE/autonomous | retained in the penguin home tree and PATH |
| .bashrc / .active_profile | preserved; managed loader added idempotently |
| Æ/profiles/azazel/bash.rc | compatibility symlink to repository-managed profiles/azazel/azazel.bash |
| Æ/config/env.sh | Bash-compatible Genesis-era environment loader |
| Æ/bin/gemini | managed entry point; preserves an existing executable or delegates to an installed CLI |
| gaia, nexus, nexusctl, ae | managed wrappers route to tools/nx.mjs |
| Termux package manager / Termux:API / ADB / wake-lock | not carried into Crostini; these are Android-specific capabilities |
| Termux startup mutation / background enforcer | intentionally disabled; no hidden loops or auto-started repair daemons |

The Genesis-compatible layout restores Æ/config/env.sh and Æ/profiles/azazel/bash.rc. If no existing executable is present, the managed Æ/bin/gemini compatibility wrapper searches PATH outside its own directory and delegates to an existing Gemini CLI; it never installs or downloads a provider client. Existing executables are preserved. The profile retains the recognizable prompt and command vocabulary but uses safe history append behavior. It does not run enforce_nexus.js, initiate ADB connections, acquire Android wake locks, install packages, or start background services at shell startup.

## Install

From a clean Crostini Debian terminal:

1. Install Git and baseline tools with the Debian package manager.
2. Clone https://github.com/Azazeleous/-z-m into $HOME/Æ/NEXUS.
3. Run bash $HOME/Æ/NEXUS/bootstrap/penguin/GAIA-PENGUIN.sh.
4. Run source ~/.bashrc and then nx doctor.

Node.js 20+ is required for the NEXUS CLI and bridge. The bootstrap does not add third-party package repositories or install Node.js implicitly. Install a trusted Node.js 20+ runtime, then run nx doctor again.

To explicitly start the local bridge after Node.js 20+ is installed, run the bootstrap with --start-bridge or use nx start. The bridge remains bound to 127.0.0.1:6080. The historical nexusctl start command is preserved through the managed wrapper.

Create a redacted local profile snapshot and a SHA-256 inventory of the Æ tree with nx backup. It preserves the historical dotfiles_TIMESTAMP folder convention under Æ/artifacts and also creates a compressed archive under Æ/artifacts/azazel-backups. Command history is excluded by default; use nx backup --include-history only after considering the privacy risk. The archive is local and is not uploaded to GitHub.

## Pull-to-configure behavior

The bootstrap installs user-local Git hooks under $HOME/Æ/system/git-hooks and configures the checkout's local core.hooksPath. After a successful git pull merge/fast-forward, Git invokes post-merge; the hook runs bootstrap/penguin/post-pull.sh, which reconciles only the approved profile link, command wrappers, directory tree, registry validation, and append-only receipt.

Use nx sync for the guarded path: it requires a clean worktree, verifies the canonical origin, performs git pull --ff-only, and runs the same reconciler. It never resets, cleans, stashes, force-pulls, merges divergent histories, or pushes. Plain git pull also runs the installed post-merge hook. GitHub CLI commands that only check out a PR branch are not git pull; the installed post-checkout hook also reconciles on branch checkout.

The pull hook does not run apt, npm install, start services, read credentials, or execute archive contents. It is a configuration reconciler, not an unrestricted post-pull script runner.

## Acceptance gates

1. bash -n passes for the profile and bootstrap scripts.
2. nx doctor reports the canonical origin, profile link, hook path, and Node.js 20+.
3. git pull --ff-only on a clean checkout produces a penguin.profile.reconciled receipt in $HOME/Æ/ledger.appendonly.
4. nx health returns healthy only after the bridge is deliberately started and verified.
5. The original DMG remains unverified until its bytes are supplied and its SHA-256 matches the recorded value.

---
The Architect / Nexus / Cryptic News LLC / Project: The Nexus Generation: GaiaSSoul / SERIES: The Nexus of Gaia / ID: 137451921129154222|040592|433855274
