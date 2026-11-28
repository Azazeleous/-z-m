# Azazeleous Ecosystem Integration Map

**[SS][TDOC-META-WRAPPER-V13-§-ECOSYSTEM-INTEGRATION]**  
**Inventory:** `ecosystem/REPOSITORY_CATALOG.json`  
**Review date:** 2026-11-28  
**Master:** `Azazeleous/-z-m`

## Governing rule

Enhance by addition and explicit adapters. Do not flatten, overwrite, or silently relocate specialist projects. A repository appearing in the catalog is not evidence that it is installed, connected, authorized, healthy, or production-ready.

The integration loop is:

`DISCOVER → IDENTIFY → CONTRACT → ADAPTER → VERIFY → ADMIT → MONITOR → ROLLBACK`

Each stage must leave evidence. Unknown is not green.

## Repository roles

| Repository | Intended responsibility | Admission state |
|---|---|---|
| `-z-m` | Master profile, registries, local bridge, Windows/Termux bootstrap | Master |
| `CRYPTIC` | Provenance, source registry, verification, error correction, enrollment and scoped runtime | Adapter candidate |
| `OMNI-KERNEL` | Audio, Termux recovery, media utilities and source catalog | Adapter candidate |
| `Geocore-Shepopalopadousard-Tone-Engine` | Browser tone synthesis and export | Adapter candidate |
| `Graphing` | Living System visualization and graph panels | Security review required |
| `Defi-` | Arbitrage analysis, paper evaluation, mining telemetry and ledger interfaces | Security review required |
| `The-Golden-Atlas-Forge` | Historical specifications and source archive | Archive only |
| `next.js` | Upstream framework fork | Excluded from mesh |

The machine-readable catalog records source evidence and known limitations. Update it when repository roles or evidence change.

## Authority and data flow

```text
                  -z-m MASTER
          catalog / workflow registry / local API
                         |
             versioned, scoped adapters
                         |
       +-----------------+-------------------+
       |                 |                   |
       v                 v                   v
    CRYPTIC           OMNI-KERNEL          Graphing
 trust / evidence     audio / recovery     visualization
       |                 |                   |
       +-----------------+-------------------+
                         |
                    Geocore Tone
                  audio synthesis

     Defi-  ---- QUARANTINED until security gates pass
     Golden Atlas ---- archive intake only; never auto-execute
```

**Authority separation**

- CRYPTIC owns its verification, provenance, enrollment, and policy implementation. The master consumes versioned evidence; it does not rewrite CRYPTIC's canonical state.
- The master owns orchestration metadata and cross-project workflow admission, not specialist computation.
- Graphing is a presentation/inspection surface. Camera, layout, animation and user interaction must not mutate authoritative kernel state. Its current server also exposes memory and quarantine reads without an observed authentication middleware; keep it disconnected until [Graphing issue #1](https://github.com/Azazeleous/Graphing/issues/1) is resolved.
- OMNI-KERNEL and Geocore provide media capabilities only through explicit local permissions and capability-scoped adapters.
- Golden Atlas artifacts remain inert source material until individually reviewed, checksummed, licensed and tested.
- Defi- remains disconnected from network-facing orchestration until its security review is closed with evidence.

## Common adapter envelope (proposed v1)

Every adapter should publish a descriptor with these fields before it can be registered:

```json
{
  "contractVersion": "1.0.0",
  "sourceId": "stable-lowercase-id",
  "sourceRepository": "owner/repository",
  "sourceCommit": "full-commit-sha",
  "schemaId": "domain.record.v1",
  "capabilities": ["health.read"],
  "accessMode": "read-only",
  "health": {
    "state": "healthy",
    "checkedAt": "RFC3339 timestamp"
  }
}
```

This is a proposed integration contract, not an existing implementation. The first adapters should be read-only. The descriptor must not contain credentials, tokens, private keys, device identifiers that are not needed, or user data.

### Admission states

- `discovered`: repository or artifact found; not inspected.
- `reviewed`: source tree and relevant code inspected.
- `adapter-candidate`: a contract candidate exists; no connection is implied.
- `configured`: local configuration exists; no health claim is implied.
- `healthy`: a live bounded health check passed at a recorded time.
- `degraded`: a check failed or freshness/coverage is insufficient.
- `security-review-required`: a blocking security finding exists.
- `archive-only`: inert reference material, not executable runtime.
- `excluded-from-mesh`: deliberately not integrated.

Never promote a state without the corresponding evidence.

## Integration order

### 1. CRYPTIC → NEXUS (first adapter)

CRYPTIC already documents a read-only source registry contract with bounded pagination, schema identity, sanitized health failures and provenance expectations. Use that contract as the first adapter model.

Required work:
1. Pin the CRYPTIC source commit and contract version.
2. Define a small adapter interface in the master repository.
3. Read only CRYPTIC health/capability metadata initially.
4. Validate response schema, size, timestamp and source identity.
5. Record the result in the master ledger without copying CRYPTIC's authoritative data.
6. Add negative tests for malformed, stale, oversized and mismatched responses.

Do not infer that CRYPTIC external providers or device radios are connected from an implemented interface.

### 2. OMNI-KERNEL → media capability

Use its documented, versioned audio stream, feedback and Termux recovery artifacts. Start with local diagnostics and exported WAV artifacts. Require explicit microphone consent and never claim a physical route is active unless the platform reports it.

### 3. Geocore → audio synthesis

Keep synthesis in its browser runtime. Expose only a typed request/result boundary to the master: preset ID, duration bound, sample rate, output format, output digest and export manifest. Do not expose raw filesystem or shell access to the renderer.

### 4. Graphing → read-only visualization (security-gated)

The visualization role is a good fit, but the current server binds to `0.0.0.0` and its `/v1/memory` and `/v1/genesis/status` GET routes return memory/quarantine data without an observed authentication middleware. Keep the repository disconnected until [Graphing issue #1](https://github.com/Azazeleous/Graphing/issues/1) is remediated and tested. After that, consume normalized snapshots from the master and CRYPTIC. Treat source-registry fingerprints and runtime labels as claims until independently recomputed and tied to a commit or signed artifact. Visualization state must remain separate from kernel state.

### 5. Defi- → quarantined review

The current source review recorded blocking issues in [Defi- issue #1](https://github.com/Azazeleous/Defi-/issues/1): network binding, permissive CORS, client-controlled role claims, MFA secret/code disclosure, unverified device-command success, fixed dashboard values and tracked SQLite runtime files. No adapter should connect this repository until those findings are remediated, tests pass, and an independent review confirms the result.

### 6. Golden Atlas → safe archive intake

Do not import archives wholesale into runtime paths. For each artifact: record source commit and path, compute digest, inspect archive entries for traversal/symlinks, classify license and data sensitivity, extract to isolated staging only after approval, scan and test, then register an immutable artifact reference.

## Cross-device rules

- Windows and Termux are separate execution environments with independent health and permission checks.
- NEXUS local bridge remains loopback-only. Do not expose it through LAN binding or router port-forwarding.
- Remote communication requires a separately reviewed authenticated encrypted transport, enrolled device identity, scoped grants, replay protection and revocation.
- REST is appropriate for bounded request/response operations; WebSocket is for live events and must add origin checks, authenticated session binding, heartbeat, sequence numbers, backpressure and reconnect/replay semantics.
- No automatic workflow may run arbitrary shell strings from a repository manifest.
- All write operations, package installs, device actions, external account access and network side effects require explicit capability grants and approval appropriate to their risk.

## Verification and rollback

For each adapter, require:
- deterministic unit tests;
- schema conformance tests;
- malformed/oversized/stale response tests;
- least-privilege and unauthorized-action tests;
- platform compatibility tests on each claimed target;
- reproducible build/test command and pinned runtime;
- provenance record with source commit and artifact digests;
- a rollback path that leaves the prior working version untouched.

A passing CI job proves only the tested commit and test profile. It does not prove production deployment, external provider availability, device connectivity, hardware performance, or physical durability.

## Current review notes

- NEXUS bridge hardening: draft PR #6; GitHub Actions verification passed at head `d5b98a86181fb9031bc12d148e26d561f6040247`; not merged.
- CRYPTIC: source adapter contract and extensive capability ledger are present; first integration candidate.
- OMNI-KERNEL: versioned audio and recovery documentation is present; local adapter remains to be implemented.
- Geocore: standalone React/Vite tone engine; no master adapter verified.
- Graphing: React/Vite visual runtime with D3 and convergence modules; [issue #1](https://github.com/Azazeleous/Graphing/issues/1) blocks integration pending authenticated reads, loopback-first binding and data minimization.
- Defi-: issue #1 opened; do not connect until resolved.
- Golden Atlas: archival repository with a placeholder README; artifact curation required.

---

**The Architect / Nexus / Cryptic News LLC / Project: The Nexus Generation: GaiaSSoul / SERIES: The Nexus of Gaia / ID: 137451921129154222|040592|433855274**
