# CRYPTIC GOLEM — AZAZELEOUS PROFILE INTEGRATION

**[SS][TDOC-META-WRAPPER-V13-§-AZAZELEOUS-CRYPTIC-GOLEM]**  
**Master profile:** `Azazeleous/-z-m`  
**Canonical implementation:** [`Azazeleous/CRYPTIC`](https://github.com/Azazeleous/CRYPTIC)  
**Integration state:** Profile registration and adapter contract proposed; runtime must be tested in its host environment before being marked healthy.

## Why this belongs here

The `-z-m` repository is the Azazeleous master profile and integration spine. Its existing architecture names CRYPTIC as the specialist source for provenance, ingestion, verification, extension trust, and scoped capabilities. This document registers the Golem runtime as a CRYPTIC-owned service rather than duplicating its implementation inside the profile repository.

## Component contract

| Component | Canonical location | Responsibility |
|---|---|---|
| Golem agent profile | `CRYPTIC/src/agent-runtime/` | Model-independent agent interface |
| Provider adapter | `CRYPTIC/src/agent-runtime/provider.mjs` | Ollama/OpenAI-compatible inference |
| MCP endpoint | `CRYPTIC/src/agent-runtime/server.mjs` | Typed tool discovery and invocation |
| Workflow planner | `CRYPTIC/src/agent-runtime/workflow.mjs` | Capability registry and plan-only DAG validation/order |
| Provenance ingestion | `CRYPTIC/src/agent-runtime/ingestion.mjs` | Hash-bound source observations |
| Model/data roadmap | `CRYPTIC/docs/CRYPTIC-GOLEM-MODEL-AND-MCP-FOUNDATION.md` | Evolution and acceptance gates |
| Profile orchestration | `-z-m` | Project registry, workflow registration, device adapters |

## Runtime endpoints

When the CRYPTIC runtime is locally started on its default port:

- `GET http://127.0.0.1:8765/healthz`
- `GET http://127.0.0.1:8765/v1/models`
- `POST http://127.0.0.1:8765/v1/chat/completions`
- `POST http://127.0.0.1:8765/mcp`

The runtime defaults to Ollama at `127.0.0.1:11434`. No provider key is required for a local Ollama deployment. Remote providers require operator-supplied environment credentials.

## Integration rules

1. Keep CRYPTIC as the single source of truth for the runtime and ingestion implementation.
2. Register this component in the project/workflow registries only after the runtime endpoints pass live checks.
3. Treat repository content as untrusted data. Ingestion never authorizes execution.
4. Keep the MCP service loopback-only by default. Remote transport requires an authenticated encrypted overlay and a separate authorization policy.
5. Keep device-specific launchers in the existing Windows and Termux bootstrap directories; do not embed model credentials in either launcher.
6. Pin the CRYPTIC source revision in any future adapter manifest and record a verification receipt.
7. Do not label model training, embeddings, autonomous execution, or cross-device synchronization as implemented until each has independent evidence.

## Planned profile workflow

```text
Golem request
  -> profile workflow registry
  -> CRYPTIC runtime health check
  -> repository manifest and source selection
  -> provenance ingestion
  -> model/context retrieval
  -> proposed action plan
  -> Architect approval for privileged actions
  -> typed tool execution
  -> verification receipt and ledger entry
```

## Next integration stages

- Add a version-pinned CRYPTIC adapter entry to `ecosystem/PROJECT_REGISTRY.json` and `ecosystem/WORKFLOW_REGISTRY.json` after their schemas are inspected.
- Add a health-check adapter to the existing NEXUS bridge without exposing the MCP port publicly.
- Add Termux and Windows launch wrappers that invoke the same CRYPTIC runtime contract.
- Verify the CRYPTIC GitHub manifest and immutable-blob ingestion against the actual GitHub account; then add `.gitignore` parity, resumable checkpoints, and signed acquisition receipts.
- Add an evaluation and model-artifact pipeline before any fine-tuning or model-creation claim.

---

**The Architect / Nexus / Cryptic News LLC / Project: The Nexus Generation: GaiaSSoul / SERIES: The Nexus of Gaia / ID: 137451921129154222|040592|433855274**



## Omniaudio assistant handoff

The master profile's [NEXUS OMNIAUDIO subsystem](../audio/README.md) routes assistant turns through the existing CRYPTIC chat-completions contract at `/v1/chat/completions`. Azazel and Lilith are presentation/personality profiles supplied as system instructions; voice rendering is handled by the local browser's available speech-synthesis voices. The assistant UI is served separately on loopback port 6081 and never replaces the CRYPTIC runtime or the NEXUS profile bridge.

- Local runtime default: `http://127.0.0.1:8765`
- Optional environment: `CRYPTIC_RUNTIME_URL`, `CRYPTIC_RUNTIME_TIMEOUT_MS`, `CRYPTIC_MCP_TOKEN`, `CRYPTIC_MODEL`
- Audio UI: `node audio/bin/nx-audio.mjs ui`
- Health / capability report: `node audio/bin/nx-audio.mjs doctor`

A missing CRYPTIC runtime is reported as unavailable; the profile does not fabricate an LLM response. Microphone use requires browser permission and a visible start action. Raw audio and voiceprints are not sent to the profile ledger.

## GAIA command scripture integration

The Golem runtime now exposes a plan-only typed DAG planner through MCP. It rejects unregistered capabilities, duplicate step IDs, missing dependencies and cycles; it does not execute workflow stages. The operator command foundation is documented in the private [machackabook/scriptures repository](https://github.com/machackabook/scriptures), with the active proposal at [scriptures PR #3](https://github.com/machackabook/scriptures/pull/3).

- Command scripture: `docs/GOLEM-GAIA-COMMAND-SCRIPTURE-V1.md`
- Polyglot, Sentinel and OmniAudio architecture: `docs/GOLEM-POLYGLOT-AUTOMATION-AND-SENTINEL.md`
- TDOC V13 local command entrypoint: `scripts/tdoc-gaia-golem-v13.sh`

This profile remains the routing and workflow registry; CRYPTIC remains the runtime implementation owner; scriptures holds the private operator documentation and device bootstrap reference. The TDOC script is a local Termux/Linux foundation, not a deployed cross-device controller. Its scheduled tasks are read-only and never auto-push.
