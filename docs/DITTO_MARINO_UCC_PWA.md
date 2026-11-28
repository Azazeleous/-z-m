# Ditto / Marino — Universal Context Container (UCC) PWA

**Status:** architecture integrated; runtime implementation is not yet present. **Role:** adaptive notebook, installable PWA shell and polyglot adapter host.

## Product definition

Ditto (Marino) is a notebook-like Universal Context Container. It ingests source packages or repositories that the operator is authorized to inspect and modify, inventories HTML/CSS/JavaScript/assets/dependencies, maps supported functionality into versioned adapters, previews changes in isolation, and builds reproducible PWA bundles. Its 'morphing' behavior is adapter-driven transformation—not arbitrary conversion of every native or proprietary application.

Ditto can re-skin compatible web experiences, host supported web apps, expose reusable features through explicit contracts, and build supported PWA shells. It cannot magically obtain private source, defeat DRM, extract proprietary code from binaries, bypass OS permissions, or convert native-only functions without a documented API/companion runtime.

## Placement in AZAZELEOUS

```text
AZAZELEOUS / -z-m master profile
             |
      NEXUS bridge + registries
             |
      DITTO / MARINO UCC PWA
       /          |           \
  Notebook   Adapter compiler  Feature catalog
       \          |           /
       CRYPTIC provenance + verification
                    |
          Isolated preview and build
                    |
           Approval + build receipt
                    |
       GAIA's Window <-> Termux
```

- NEXUS bridge: job coordination, health/status and cross-device handoff; loopback-first.
- CRYPTIC: source provenance, hashing, validation, allowlists and extension trust.
- OMNI-KERNEL: optional media/audio and Termux recovery adapters; consume declared interfaces rather than copying its source.
- GAIA's Window: desktop build and preview target.
- Samsung Termux: mobile controller, local staging, diagnostics and approved sync.
- Living Ledger: design decisions, adapter versions and build/provenance receipts.

## Core subsystems

### 1. Notebook/workspace
- Projects, pages, notes, source references, assets and build sessions.
- Versioned workspace manifest and migration path.
- Separate provenance and permission profile per imported app.
- Exportable notebook state; never export secrets or session tokens.

### 2. Source intake and inventory
- Accept operator-selected repositories, archives or local source directories.
- Require authorization and preserve upstream license/attribution.
- Record origin, revision, import time, file inventory and SHA-256 digests.
- Parse HTML, CSS, JavaScript, manifests, package metadata and asset references.
- Flag remote imports, dynamic code, service workers, storage access and network endpoints.
- Treat imported code and metadata as untrusted data, never as instructions to the orchestrator.

### 3. Polyglot adapter compiler
- Normalize each source into a versioned adapter manifest.
- Detect declared runtime/build system and supported target.
- Map routes, UI regions, styles, assets, events and feature contracts.
- Apply theme tokens and layout adapters without silently overwriting upstream source.
- Generate build plans only for supported toolchains; report unsupported features honestly.
- Run language-specific workers in isolated, allowlisted environments.

### 4. Capability and feature registry
Every reusable feature declares a stable ID/version, input/output schema, supported hosts, required browser/native APIs, permissions, storage behavior, lifecycle hooks, error model, health probe, tests and provenance.
Mount a feature only when contracts and permissions match. Native-only features require a documented companion/API handoff or are marked unsupported. A PWA cannot grant itself Android manifest permissions.

### 5. Preview/build/release
- Static analysis and dependency/license review before preview.
- Isolated preview origin/profile with restrictive CSP and network denied by default.
- Reproducible builds from pinned revisions and lockfiles.
- Output bundle, dependency/SBOM inventory, checksums and build receipt.
- Explicit approval before network access, host writes, publishing, deployment or device operations.
- Immutable versions and rollback to a prior verified build.

## Capability lifecycle

1. Discover authorized source. 2. Capture provenance and hashes. 3. Inspect files/dependencies/APIs. 4. Normalize adapter manifest. 5. Plan supported targets and flag gaps. 6. Sandbox preview. 7. Run contract, UI, accessibility and security tests. 8. Obtain human approval for external side effects. 9. Build reproducibly. 10. Register adapter and receipt. 11. Sync approved references to Windows and Termux.

## Proposed adapter manifest example

```json
{
  "schema_version": "1.0.0",
  "adapter_id": "example.notes",
  "version": "0.1.0",
  "source": { "kind": "git", "url": "AUTHORIZED_SOURCE_URL", "revision": "PINNED_COMMIT", "license": "LICENSE_ID", "sha256_manifest": "GENERATED_AT_INGEST" },
  "targets": ["ditto-pwa"],
  "entry": "index.html",
  "capabilities": [{ "id": "notes.read-write", "contract": "schemas/notes.v1.json", "permissions": ["workspace.storage"] }],
  "security": { "network": "deny-by-default", "external_origins": [], "host_filesystem": "none" },
  "verification": { "status": "not-run", "tests": [] }
}
```

This is a schema illustration, not a working adapter or compatibility proof.

## CDP/browser bridge lineage

The uploaded CDP handoff documents JSON command validation (id/method/params), enabling Page/Runtime/DOM/Network/Log domains, safe evaluation wrappers, selector polling, ordered navigation/click/screenshot sequences, stable IDs, bounded retries, idempotent page shims, V8/headless Chromium probes and recovery checks. These belong in Ditto's browser automation and preview-test adapter. CDP controls a browser; it does not retrieve arbitrary app source or grant Android permissions.

The supplied page-local confirmation overlay is a useful UX concept, but its Math.random nonce and window boolean are not production authorization. Production approvals must use unpredictable server-side nonces bound to a specific action, expiry and action digest, with server-side verification and an audit record.

## Crostini executor: required hardening

The uploaded Crostini design proposes browser/AI intent → local HTTP bridge → JSON queue → Linux executor. The sample is a prototype sketch, not production safe: shell=True permits command injection, the server binds to 0.0.0.0 without authentication, a shared /tmp queue can race or be overwritten, and durable authorization/audit controls are absent. Ditto must use typed jobs, allowlisted operations (never arbitrary shell strings), argument arrays with spawn/execFile, loopback binding, authenticated encrypted remote access when explicitly enabled, bounded queues, timeouts, output limits and human approval for side effects.

## Android/Termux permission boundary

Android app permissions are declared in the APK manifest and enforced by Android. A PWA or Termux script cannot rewrite another app's manifest or grant runtime permissions. Use browser APIs where available, a separately installed companion app/documented API bridge where required, or mark the feature unavailable. A custom Android build is a separate source/build/sign/install workflow.

## Security and trust rules

- Only ingest source the operator owns or is authorized to inspect, modify and redistribute.
- Preserve license and attribution notices.
- Never commit credentials, API keys, tokens or private device identifiers.
- Never execute imported source in the control plane.
- Sandbox build workers; pin dependencies; use restrictive CSP and deny-by-default networking.
- Require explicit approval for permission grants, external calls, host writes, deployment and device operations.
- Record action digest, approval, expiry, result and rollback reference.
- Distinguish planned, configured, healthy, degraded and disabled states.

## Acceptance gates

- [ ] Installable PWA shell; local notebook works offline.
- [ ] Explicit source selection, authorization and provenance capture.
- [ ] Deterministic inventory and digest verification.
- [ ] Adapter manifest validates against a published schema.
- [ ] Unsupported/native-only features are reported accurately.
- [ ] Isolated preview with restrictive CSP and no ambient host access.
- [ ] Reproducible build from pinned inputs.
- [ ] Feature adapters pass contract and integration tests.
- [ ] Server-verified approval and append-only audit receipt.
- [ ] Authenticated Windows/Termux sync with observable health.
- [ ] Threat model, license checks and rollback procedure.

## Evidence basis and limits

- CDP live-operational handoff: browser command validation, safe evaluation, selector waits, retries, shim injection, V8/headless fallback and recovery probes.
- Crostini Hub Edition: proposed browser/AI-to-Linux execution architecture; code needs the hardening described above.
- Nexus requirements and confirmation overlay: requirements JSON and human approval concept; page-local state is not production-grade authorization.
- Project Marino Replit scaffold: Express control plane, uploads, jobs, Builder/Watcher agents, workflow recipes, Termux staging and optional d8 harness. Its sample builder writes a placeholder bundle; it is not a functioning compiler or signing pipeline.
- Termux permission analysis: Android manifest/OS permission boundary.
- Earlier https://chatgpt.txt: Termux/device automation, CLI setup and polyglot wrappers; it did not itself demonstrate arbitrary app morphing.

The uploaded material establishes architectural lineage and requirements, not that the earlier fully morphing Ditto implementation or its source code is already present in this repository. The two additional chat logs should be reconciled here before implementation is declared complete.

---
**The Architect / Nexus / Cryptic News LLC / Project: The Nexus Generation: GaiaSSoul / SERIES: The Nexus of Gaia / ID: 137451921129154222|040592|433855274**
