# Integration Source Register — 2026-12-03

This register records how the current project uploads were handled during the NEXUS V16 integration. The raw local filesystem audit is intentionally not published to this repository.

| Source upload | Disposition | Reason / integration |
|---|---|---|
| `Endgame Customization Setup.txt` | Integrated as `docs/GROK-ARCHITECT-PROFILE.md` | Preserves the Architect profile and command vocabulary, adding explicit authority, evidence, and execution boundaries. |
| First `APT archive cleanup script.txt` | Corrected as `maintenance/linux/apt-cache-cleanup.sh` | Original ignored APT failures, deleted the partial-download directory, and ran `apt update` as part of cache cleanup. New script previews by default and requires `--apply`. |
| Second upload named `APT archive cleanup script.txt` | Integrated as `docs/HEALING-MESH-DESIGN.md` | Its actual contents describe a healing mesh, not APT cleanup. Unsafe broad process-kill and unverified restore patterns are explicitly rejected. |
| `Script validation and integration.txt` | Reviewed; not copied as executable code | It is a narrative summary, not the bootstrap source. Applebot CIDRs are not promoted into routing/firewall rules without the original data and current official verification. |
| `xed_fs_audit.txt` | Retained as local-only evidence | A home-directory inventory can reveal private paths and configuration metadata. It is not copied into this public repository. |

## Repository integration

- Canonical repository: `Azazeleous/-z-m`.
- Integration branch: `feat/nexus-cross-platform-bootstrap-v16`.
- Base: `feat/termux-v15-diagnostics-test-suite`.
- Existing `tools/nx.mjs` remains the command router; no echo-only replacement is introduced.
- `nexus-bootstrap` and `apt-cache-maintenance` are registered in the project and workflow registries.
- Existing NEXUS bridge remains loopback-only at `127.0.0.1:6080`.
- No existing draft pull request is merged or overwritten by this change.

## Evidence policy

A source summary is not proof of execution. The V16 bootstrap records a local ledger receipt and a bridge event when run. GitHub Actions validates source syntax and the existing bridge regression suite. Physical Windows/Termux execution remains a separate host acceptance gate.
