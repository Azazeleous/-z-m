# NEXUS Healing Mesh — implementation contract

**Status: DESIGN / OBSERVE-ONLY.** This document is an integration contract, not a running daemon or a claim of self-healing deployment.

## Target topology

```text
NEXUS bridge + nx CLI
        |
        +-- Process observer
        +-- Asset integrity observer
        +-- Snapshot planner
        +-- Memory / resource observer
        +-- Append-only event ledger
        +-- Human-gated recovery coordinator
```

## Safety corrections to the earlier proposal

1. **Process recovery:** never use broad `pkill -f router.ts`. A future guardian may restart only a process it started or a service with a verified service-manager identity and an explicit allowlist.
2. **Memory policy:** observe and alert first. Do not send an unhandled signal or kill a process based only on a hard-coded RSS threshold. Any future recycle policy needs workload-specific limits, cooldowns, health checks, and a human-approved policy.
3. **Asset restoration:** file existence is insufficient. Restore only from a verified backup whose digest matches an approved manifest; write to a temporary path, verify, then atomically replace.
4. **Snapshots:** never archive the entire home directory indiscriminately. Use an explicit allowlist and exclude credentials, tokens, SSH material, browser profiles, caches, device pairing data, and volatile runtime state. Encrypt before off-device storage.
5. **State restoration:** a timestamp-only JSON file is not runtime-state persistence. Define and version a schema before claiming recovery.
6. **Event bus:** append JSONL records with schema version, timestamp, node identifier, event type, and content digest. Do not store secrets or raw chat/audio content.
7. **Promotion:** follow ADAM gates — Observe → Propose → Validate → Promote. Promotion and destructive recovery require human approval.

## Event vocabulary

- `process.health`
- `asset.integrity`
- `snapshot.created`
- `resource.threshold`
- `recovery.proposed`
- `recovery.approved`
- `recovery.completed`
- `recovery.failed`

## Acceptance gates before implementation

- [ ] Manifest schema and path allowlist reviewed.
- [ ] Process ownership and service-manager integration tested on each target OS.
- [ ] Snapshot restore tested into a disposable directory.
- [ ] Digest verification and append-only receipt tests pass.
- [ ] Memory alerts tested without terminating processes.
- [ ] Recovery actions require explicit policy and approval.
- [ ] Termux, Windows, and Linux acceptance evidence captured separately.

Until these gates pass, this subsystem remains observational and declarative. The current NEXUS bridge and `tools/nx.mjs` are the operational baseline.
