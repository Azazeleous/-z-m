# MUYPDF.AI — Living Architecture / Edition 02
**[SS][TDOC-META-WRAPPER-V13-§-GAIA-LIVING-SYSTEM]**  
**Project:** The Nexus Generation: GaiaSSoul  
**Architectural home:** [Azazeleous/-z-m](https://github.com/Azazeleous/-z-m)  
**Status:** Architecture and local-first implementation plan; integrations are capability-gated, not presumed active.

> The Architect approves. The Guardian observes. The Golem processes reviewed data. The Forge builds. The Ledger records.

## 1. System purpose
MUYPDF.AI is the living project presentation and engineering map for a local-first, multimodal, multi-agent development environment. It unifies a three-region desktop compositor, model containers, delegated minion workers, an ingestion/normalization pipeline, an evidence ledger, and a Termux mobile controller. The presentation is a navigable document; it is not itself proof that external services, sensors, models, or devices are connected.

## 2. Three-region desktop compositor

```mermaid
flowchart TB
  subgraph DESKTOP["Full-screen NEXUS workspace"]
    subgraph LEFT["Region A — Guardian / Control plane"]
      A1["PowerShell ISE elevated operator console"]
      A2["Localhost intranet + §γ⁹ stylesheet"]
      A3["Browser / UI automation"]
      A4["Router policy: OpenWrt, SSH, DMZ, port-forward review"]
      A5["Security evidence + human approval"]
    end
    subgraph RIGHT["Region B — NEXUSGMNI / Multimodal Golem"]
      B1["Split chat + model adapters"]
      B2["Computer-use / browser worker"]
      B3["OmniAudio + Vosk / speech adapters"]
      B4["Lyria / Veo / media pipeline adapters"]
      B5["Azure DevOps / GitHub task workers"]
      B6["Ingestion queue → parse → classify → cache"]
    end
    subgraph BOTTOM["Region C — AZAZEL / Lilith operator studio"]
      C1["Termux + mobile controller"]
      C2["WebTV / Fire TV / Roku integrations"]
      C3["Home automation + media"]
      C4["DragonEyeOS / ChronosWatcher R&D"]
      C5["Research, human-in-the-loop approvals"]
    end
  end
  A5 --> B6
  B6 --> B1
  B1 --> C5
  C5 -->|"approved tasks only"| A1
  C1 <-->|"authenticated, scoped channel"| B1
```

Each region is one independently managed window group. Each group may contain 3–4 subpanels. The right region is the three-terminal NEXUSGMNI surface; the left is the Guardian/control plane; the lower region is the AZAZEL/Lilith operator studio. A selected panel receives foreground focus; inactive panels may render as subdued background layers while their processes are paused or throttled according to resource policy. Visual animation must never imply that a data source is live when it is not.

## 3. Runtime and data path

```mermaid
flowchart LR
  S["Whitelisted sources
RSS / APIs / sensors / geo feeds"] --> G["Source gateway
allowlist + TLS + rate limits"]
  G --> Q["Ingestion queue"]
  Q --> P["Parse / normalize / timestamp"]
  P --> C["Cache + provenance envelope"]
  C --> R["Golem model router"]
  R --> M["Isolated model containers"]
  M --> W["Minion workers
scoped tasks"]
  W --> H["Human review gate"]
  H --> L["Append-only evidence ledger"]
  L --> D["Docs / apps / reports / Git commits"]
  D --> V["Verification + release"]
```

**Canonical event envelope:** event ID, source ID, source URL or device identity, observed-at timestamp, received-at timestamp, content hash, parser version, classification, consent/authorization scope, retention class, worker/model identity, and review status. Preserve raw evidence separately from derived summaries. A hash is an integrity check, not proof of truth or origin.

### Model containerization
- Run each model behind a versioned adapter contract; isolate runtime, filesystem, network egress, and credentials.
- Keep model weights and inference runtimes in separate versioned images where practical.
- Route by modality, latency, privacy class, and task capability; support fallback without silently changing provenance.
- Use explicit resource budgets (CPU, memory, GPU, concurrency, timeout) and health checks.
- No model container receives broad host filesystem or router access by default.
- A model response is an untrusted proposal until validated by policy and, where required, human approval.

### Overlapping but separate chat
Each model/agent has a distinct transcript, identity, tool scope, and provenance. A shared conversation view may aggregate responses, but must preserve attribution and prevent one agent from impersonating another. Cross-agent context is an explicit, logged handoff—not an invisible shared credential pool.

## 4. Minion worker lifecycle
1. Architect/operator defines an objective and allowed sources.
2. Orchestrator decomposes the objective into bounded tasks.
3. Worker receives a short-lived capability token and scoped input bundle.
4. Worker fetches only allowlisted data and records source metadata.
5. Parser validates schema, timestamps, size, and content type.
6. Golem indexes the normalized result; raw payload remains traceable.
7. Human reviewer accepts, rejects, or requests rework for consequential actions.
8. Approved outputs become documentation, code proposals, or ledger events.
9. Tests and provenance checks run before a commit or deployment.

Workers may accelerate collection and parallel analysis; they do not bypass access controls, rate limits, licensing, robots policies, consent, or review.

## 5. Security model matrix

| Boundary / asset | Threat | Required control | Evidence / acceptance test |
|---|---|---|---|
| Model container | Prompt injection / tool misuse | Treat retrieved text as data; tool allowlists; no ambient credentials | Injection test cannot expand tool scope |
| Host filesystem | Data exfiltration / destructive writes | Read-only mounts by default; per-task output directory; backup | Worker cannot read unrelated home directories |
| Network egress | SSRF / lateral movement | Egress allowlist; DNS/IP validation; block private ranges unless explicitly approved | Denied destinations logged |
| Router / OpenWrt | Unauthorized configuration | Read-only discovery first; signed change plan; human approval | No config mutation without approval |
| SSH / FTP | Credential theft | SSH keys, least privilege, no plaintext FTP; rotate/revoke | Auth logs; no secrets in repo |
| RSS / web sources | Malicious content / poisoning | Parser sandbox; size/type limits; source reputation and provenance | Malformed feed quarantined |
| Sensor / geospatial feed | Spoofing / privacy exposure | Source authentication, consent, minimization, coarse location by default | Provenance + retention review |
| Audio pipeline | Eavesdropping / false wake | Local wake-word option, explicit mic state, noise-floor calibration, visible mute | Mic state observable; no hidden capture |
| Face / identity features | Spoofing / biometric misuse | Prefer OS-managed Windows Hello; never store raw face templates in app; fallback access | OS sign-in remains authoritative |
| Ledger | Tampering / repudiation | Append-only events, hash chaining, signed checkpoints, backup | Verify chain and restore test |
| GitHub / CI | Supply-chain compromise | Pinned actions, branch protection, secret scanning, review | CI policy and dependency audit |
| Desktop compositor | UI spoofing / overlay abuse | Clearly identify trusted OS surfaces; no imitation of OS credential prompts | Usability and spoofing test |
| Human approval | Confused-deputy actions | Show exact action, target, scope, and rollback before approval | Approval record binds to action hash |

**Security invariant:** the custom NEXUS desktop overlay is an application workspace, not a Windows authentication boundary. Windows Hello and Windows session security remain authoritative. Do not disable, replace, intercept, or imitate Ctrl+Alt+Delete, Windows sign-in, or secure desktop. The workspace may cover the ordinary desktop when deliberately activated, but must provide a documented exit and must not claim to secure the device while the Windows session is unlocked.

## 6. Audio and media architecture
The audio graph is modular: microphone/input → voice activity detection → noise profile → speech recognition adapter (Vosk or approved cloud STT) → intent router → assistant → speech synthesis adapter (Windows SAPI / approved TTS) → output mixer. Lyria/Veo or other media generators are optional creative adapters, not assumed local services.

Noise processing should use measured calibration, not fixed frequency guesses: estimate ambient noise during a user-authorized calibration window, apply conservative filtering, preserve speech intelligibility, and expose bypass/restore controls. Ducking is driven by audio activity and user preference. Never transmit captured audio to a remote service without explicit disclosure and authorization.

## 7. Termux mobile node
The mobile node is a controller and local automation host, not a privileged Android system service. The included `termux/nexus_archive_forge.sh`:
- configures a backed-up Termux shell profile;
- scans user-accessible storage and the Æ downloads directory for ZIP archives;
- lists candidates and extracts only after explicit selection;
- rejects path traversal and symlinks, checks archive size, and writes to isolated destination folders;
- records logs and SHA-256 manifests;
- never executes extracted scripts or installs packages from an archive automatically.

Android storage permissions must be granted through Termux:API / Android settings. The script cannot bypass Android sandbox boundaries.

## 8. Ledger and evidence model
Use append-only JSONL records with event IDs, timestamps, actor, action, target, before/after hashes, source references, decision, and reviewer. Periodically create signed/hash checkpoints and off-device backups. Corrections are new events that reference the superseded event; do not rewrite history. Do not put credentials, raw biometric data, private keys, or unrestricted personal data in the ledger.

## 9. Deployment phases
- **P0 — Inventory:** identify devices, OS versions, existing repo files, and source permissions.
- **P1 — Local shell:** install Termux profile and safe archive workflow; verify on a test archive.
- **P2 — UI shell:** build local HTML compositor and keyboard navigation; no privileged overlays.
- **P3 — Model adapters:** add one model at a time with isolated credentials and health checks.
- **P4 — Ingestion:** add allowlisted RSS/API sources, schema validation, and provenance.
- **P5 — Workers:** add bounded minion tasks, quotas, and human review.
- **P6 — Ledger:** append-only records, checkpoint verification, backup/restore test.
- **P7 — Device integrations:** integrate home media and network equipment read-only first.
- **P8 — Release:** tests, threat review, rollback plan, and operator sign-off.

## 10. Acceptance criteria
- Every live-looking widget exposes source, last update, and stale/offline state.
- No agent can exceed its declared tool and network scope.
- Every derived artifact links to source event IDs and model/worker versions.
- Archive extraction is traversal-safe and never auto-executes content.
- Windows Hello remains the OS authentication authority.
- Ledger integrity can be checked and restored from backup.
- All external integrations are labeled connected, disconnected, or unconfigured based on actual health checks.

## 11. Roadmap
**Near term:** HTML compositor, Termux archive forge, schema-first event ledger, local Vosk adapter, GitHub CI checks.  
**Mid term:** model container orchestration, multi-agent transcript aggregation, Azure DevOps task bridge, OpenWrt read-only telemetry, audio ducking and calibration.  
**Long term:** GPU scheduling, multimodal temporal index, signed model/tool manifests, device fleet health, richer real-time geospatial visualization, and reproducible app/business generation pipelines.

## 12. Non-goals and honesty rules
This edition does not claim a deployed Windows shell, active camera tracking, continuous sensor surveillance, a working Veo/Lyria endpoint, Azure DevOps connectivity, a trained Golem, or a live router defense appliance. Those are integration targets. Each becomes “active” only after credentials are configured, a health check passes, and evidence is recorded.

---
**The Architect / Nexus / Cryptic News LLC / Project: The Nexus Generation: GaiaSSoul / SERIES: The Nexus of Gaia / ID: 137451921129154222|040592|433855274**
