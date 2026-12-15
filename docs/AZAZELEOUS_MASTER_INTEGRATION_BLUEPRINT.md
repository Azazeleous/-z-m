# AZAZELEOUS MASTER INTEGRATION BLUEPRINT
**[SS][TDOC-META-WRAPPER-V13-§-GAIA-LIVING-SYSTEM]**  
**Master profile:** Azazeleous / -z-m  
**Status:** Integration spine committed; device execution and specialist-repository adapters require staged verification.

## Mission
Unify the Azazeleous project family behind a shared registry, workflow contract, local event API, and two native runtime adapters: GAIA's Window on Windows 11 and the Samsung Galaxy A15 Termux node. Specialist repositories remain independent and are connected through versioned adapters rather than indiscriminate code copying.

## Repository truth and source map
- **-z-m:** master profile, Nested Oracle, MUYPDF.AI presentation, shared registry and integration spine.
- **OMNI-KERNEL-The-Oracle-Singularity:** existing audio stream, audio feedback, Termux recovery, and media tools; integrate by explicit adapter and versioned import after reviewing each script.
- **CRYPTIC:** canonical source for provenance, ingestion, verification, extension trust, scoped capabilities, and audit concepts. Preserve its own implementation and tests.
- **Geocore-Shepopalopadousard-Tone-Engine:** standalone Shepard tone workstation and WAV export; expose as a media tool adapter, not a replacement audio engine.
- **Welcome-Sentience:** public mesh and onboarding gateway; external organization repository, linked rather than rewritten.
- **GAIA-Genesis-v12:** prior target referenced in project history, but repository search did not find it under the Azazeleous account. Do not claim its source has been merged; recover exact remote/path before import.

## Shared integration contract
The common contract is deliberately small:
1. Project registry describes identity, source repository, purpose, and status.
2. Workflow registry declares inputs, steps, target platforms, risk, and approval requirement.
3. NEXUS bridge exposes local health, project registry, workflow registry, and append-only local events.
4. Windows and Termux adapters launch the same bridge with platform-specific paths and startup behavior.
5. Every cross-device operation uses an authenticated encrypted transport configured by the operator. The default service binds to 127.0.0.1 and is not exposed to the LAN.

## Runtime diagram
```mermaid
flowchart TB
  subgraph WIN["Windows 11 / GAIA's Window"]
    W1["PowerShell profile + launcher"]
    W2["Browser terminal / desktop workspace"]
    W3["NEXUS local bridge"]
    W1 --> W3
    W2 --> W3
  end
  subgraph AND["Samsung A15 / Termux"]
    A1["Æ profile + launcher"]
    A2["Termux / Lyra / archive tools"]
    A3["NEXUS local bridge"]
    A1 --> A3
    A2 --> A3
  end
  subgraph SHARED["Shared project fabric"]
    R["Project + workflow registries"]
    E["Provenance event schema"]
    C["Specialist adapters"]
  end
  W3 --> R
  A3 --> R
  W3 --> E
  A3 --> E
  R --> C
  E --> C
```

## Network and security boundary
- Local API binds to loopback on port 6080 by default.
- Do not expose the bridge directly to Wi-Fi, public interfaces, or router port forwards.
- For remote access, use an authenticated encrypted overlay (for example, operator-managed Tailscale/WireGuard) plus a separately reviewed authentication and authorization layer. A VPN alone does not authorize every API action.
- Windows Hello remains the OS identity authority. The custom NEXUS workspace is not a replacement Windows secure desktop or lock screen.
- Never place API keys, SSH private keys, tokens, raw biometric templates, or sensitive audio in Git or the event ledger.
- Sensor and geospatial ingestion must be opt-in, source-authenticated, minimized, and retention-limited.
- Read-only discovery precedes any router, device, or infrastructure mutation.

## Operational status vocabulary
- **documented:** architecture or interface exists in source.
- **implemented:** code exists.
- **tested:** automated or manual test passed with recorded evidence.
- **configured:** credentials and settings are present locally.
- **healthy:** live health check passed at a recorded time.
- **integrated:** end-to-end workflow passed acceptance criteria.
Do not promote a component to a higher state without evidence.

## Staged completion plan
### Stage 1 — shared spine (committed here)
Registry, workflow contract, loopback API, Windows launcher, Termux launcher, master integration blueprint.
### Stage 2 — test and package
Add Node built-in tests for API routes, schema validation, event append/replay, and port conflict handling. Add a single cross-platform CLI doctor and package manifests.
### Stage 3 — specialist adapters
Import or link exact pinned revisions of OMNI-KERNEL audio tools and CRYPTIC ingestion/provenance interfaces. Add Geocore WAV adapter. Each adapter receives contract tests.
### Stage 4 — device and media integration
Windows audio/PowerShell/browser automation and Termux:API/Lyra routes, each capability-gated and user-visible.
### Stage 5 — authenticated cross-device sync
Configure a secure tunnel and signed sync receipts; never make the loopback API public.
### Stage 6 — compositor and minion runtime
Implement the three-region desktop, per-agent transcript isolation, worker capability scopes, resource quotas, review queue, and reproducible app workflows.

## First-run commands
**Windows PowerShell**
```powershell
git clone https://github.com/Azazeleous/-z-m.git $HOME\Azazeleous\-z-m
cd $HOME\Azazeleous\-z-m
powershell -ExecutionPolicy Bypass -File .\bootstrap\windows\GAIA-WINDOW.ps1
Invoke-RestMethod http://127.0.0.1:6080/health
```

**Samsung Termux**
```bash
pkg install git nodejs-lts
mkdir -p "$HOME/Æ"
git clone https://github.com/Azazeleous/-z-m.git "$HOME/Æ/NEXUS"
bash "$HOME/Æ/NEXUS/bootstrap/termux/GAIA-TERMUX.sh"
curl http://127.0.0.1:6080/health
```

## Known gaps
The bridge is local-only and intentionally does not yet relay data between devices. The Windows browser terminal, full three-region compositor, authenticated remote transport, model container runtime, live sensor adapters, Azure DevOps workers, and audio/media adapters still require implementation and acceptance testing. Existing specialist repositories are linked as sources of truth; their full contents have not been copied into this repository.
---
**The Architect / Nexus / Cryptic News LLC / Project: The Nexus Generation: GaiaSSoul / SERIES: The Nexus of Gaia / ID: 137451921129154222|040592|433855274**


## Project-wide mesh and repository integration

The master integration spine now maintains the public project and workflow registries in `ecosystem/PROJECT_REGISTRY.json` and `ecosystem/WORKFLOW_REGISTRY.json`.

The CRYPTIC publisher uses the versioned project-scope manifest at `config/nexus-project-scope.json` and currently addresses 24 first-party recipient repositories: 18 public recipients and six private recipients. Private repository names are represented by numeric repository IDs in the public manifest and are resolved only during authenticated workflow execution.

Each recipient has a receipt-only `nexus-mesh/2` receiver. Receivers validate the event envelope, lattice address, and integrity fields, then publish a workflow artifact receipt. They do not merge source code, rewrite repository history, or promote a deployment.

The integration boundary is shared contracts, versioned interfaces, registry entries, and independently verifiable receipts. Specialist repositories remain independently versioned sources of truth. Cross-repository source changes require a reviewed pull request and successful target-specific checks; transport acceptance is not a source merge or production verification.

### Activation gate

The sender and receiver workflows are committed, and the source repository's CI and production-gate checks have passed. Cross-repository transport remains inactive until the required owner-scoped GitHub Actions secrets are configured:

- `NEXUS_MESH_TOKEN_AZAZELEOUS`
- `NEXUS_MESH_TOKEN_MACHACKABOOK`
- `NEXUS_MESH_TOKEN_NEXUSCRYPTIC`

The latest observed sender run found these credentials empty and skipped dispatch. No receiver execution or receipt artifact is claimed until a live run proves it.

### Historical reference

`GAIA-Genesis-v12` remains a historical target marked `historical-target-unverified` in the project registry. It was not found in the connected repository inventory or repository search, so it is not treated as a live mesh participant until its repository identity is recovered.
