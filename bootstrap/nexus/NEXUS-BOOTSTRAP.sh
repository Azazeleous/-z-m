#!/usr/bin/env bash
# [SS][TDOC-UNIVERSAL-TEMPLATE-vFINAL][NEXUS-BOOTSTRAP-V16]
# The Architect / Nexus / Cryptic News LLC
# Cross-platform GAIA Nexus bootstrap; Termux, Linux, macOS.
# Uses the repository's real tools/nx.mjs command router. No arbitrary shell API.
set -Eeuo pipefail
umask 077

AE="${AE:-$HOME/Æ}"
LOG_DIR="$AE/logs"
mkdir -p "$LOG_DIR" "$AE"/{bin,autonomous,system,docs,downloads,tmp,remedy,cloud/NexusDrive}
LOG="$LOG_DIR/nexus-bootstrap-$(date +%Y%m%d-%H%M%S).log"
LEDGER="$AE/ledger.appendonly"
touch "$LEDGER"
chmod 600 "$LEDGER" 2>/dev/null || true
log(){ printf '[%s] %s\n' "$(date -Is)" "$*" | tee -a "$LOG"; }
die(){ log "ERROR: $*"; log "SESSION ALIVE — no shell exit requested."; return 1; }

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd -P)"
CANDIDATE="$(cd "$SCRIPT_DIR/../.." 2>/dev/null && pwd -P || true)"
if [[ -n "$CANDIDATE" && -f "$CANDIDATE/tools/nx.mjs" ]]; then
  ROOT="$CANDIDATE"
else
  ROOT="${NEXUS_REPO:-$AE/NEXUS}"
fi
export AE ROOT
export NEXUS_REPO="$ROOT"
export NEXUS_HOST=127.0.0.1
export NEXUS_PORT=6080
export NEXUS_URL=http://127.0.0.1:6080

command -v git >/dev/null 2>&1 || { die "Git is required. Install it with your platform package manager."; exit 1; }
command -v node >/dev/null 2>&1 || { die "Node.js 20+ is required. Install Node.js LTS and rerun."; exit 1; }
NODE_MAJOR="$(node -p 'Number(process.versions.node.split(".")[0])')"
(( NODE_MAJOR >= 20 )) || { die "Node.js 20+ required; found $(node --version)."; exit 1; }

if [[ ! -f "$ROOT/tools/nx.mjs" ]]; then
  if [[ -e "$ROOT" && -n "$(find "$ROOT" -mindepth 1 -maxdepth 1 -print -quit 2>/dev/null)" ]]; then
    die "Target exists but is not a NEXUS checkout: $ROOT"; exit 1
  fi
  mkdir -p "$(dirname "$ROOT")"
  log "Cloning canonical repository into $ROOT"
  git clone --filter=blob:none --branch "${NEXUS_REF:-feat/nexus-cross-platform-bootstrap-v16}" --single-branch https://github.com/Azazeleous/-z-m.git "$ROOT" || { die "Git clone failed."; exit 1; }
fi
[[ -f "$ROOT/core/bridge/server.mjs" && -f "$ROOT/package.json" ]] || { die "Repository structure is incomplete: $ROOT"; exit 1; }

PROFILE="$HOME/.bashrc"
touch "$PROFILE"
MARKER="# >>> AZAZELEOUS NEXUS V16 PROFILE >>>"
if ! grep -Fq "$MARKER" "$PROFILE"; then
  cp -p "$PROFILE" "$PROFILE.nexus-backup.$(date +%s)" 2>/dev/null || true
  {
    printf '\n%s\n' "$MARKER"
    printf 'export AE=%q\n' "$AE"
    printf 'export NEXUS_REPO=%q\n' "$ROOT"
    printf 'export NEXUS_HOME=%q\n' "$AE"
    printf 'export PATH="$AE/bin:$AE/autonomous:$PATH"\n'
    printf '%s\n' '# <<< AZAZELEOUS NEXUS V16 PROFILE <<<'
  } >> "$PROFILE"
  log "Installed idempotent shell profile block; backup retained."
else
  log "V16 shell profile block already exists."
fi
export PATH="$AE/bin:$AE/autonomous:$PATH"

cat > "$AE/bin/nx" <<'NX_EOF'
#!/usr/bin/env bash
set -Eeuo pipefail
AE="${AE:-$HOME/Æ}"
NEXUS_REPO="${NEXUS_REPO:-$AE/NEXUS}"
[[ -f "$NEXUS_REPO/tools/nx.mjs" ]] || { printf 'NEXUS CLI not found: %s\n' "$NEXUS_REPO/tools/nx.mjs" >&2; exit 127; }
exec node "$NEXUS_REPO/tools/nx.mjs" "$@"
NX_EOF
chmod 700 "$AE/bin/nx"

bridge_healthy(){
  node --input-type=module -e 'fetch("http://127.0.0.1:6080/health",{signal:AbortSignal.timeout(1500)}).then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))' >/dev/null 2>&1
}
if bridge_healthy; then
  log "Existing NEXUS bridge is healthy on 127.0.0.1:6080."
else
  log "Starting NEXUS bridge on loopback only."
  (cd "$ROOT" && nohup node core/bridge/server.mjs >>"$LOG" 2>&1 </dev/null &)
  ready=0
  for ((i=0;i<15;i++)); do
    if bridge_healthy; then ready=1; break; fi
    sleep 1
  done
  (( ready == 1 )) || { die "Bridge failed its health check; inspect $LOG."; exit 1; }
fi

log "Running NEXUS bridge regression tests."
if (cd "$ROOT" && node --test core/bridge/server.test.mjs) >>"$LOG" 2>&1; then
  log "Bridge regression tests passed."
else
  die "Bridge regression tests failed; inspect $LOG."; exit 1
fi

node "$ROOT/tools/nx.mjs" health | tee -a "$LOG"
node --input-type=module -e 'const r=await fetch("http://127.0.0.1:6080/api/events",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({type:"bootstrap.completed",payload:{platform:process.platform,node:process.env.HOSTNAME||"unknown",node_version:process.versions.node}}),signal:AbortSignal.timeout(4000)});if(!r.ok)process.exit(1)' || log "WARN: event receipt unavailable."
CLI_SHA="$(sha256sum "$ROOT/tools/nx.mjs" | awk '{print $1}')"
HEAD="$(git -C "$ROOT" rev-parse --short HEAD 2>/dev/null || printf 'unversioned')"
printf 'NEXUS_BOOTSTRAP_V16|%s|%s|%s\n' "$(date -Is)" "$HEAD" "$CLI_SHA" >> "$LEDGER"
log "NEXUS V16 bootstrap complete. Root=$ROOT"
log "Commands: nx doctor | nx health | nx projects | nx workflows | nx heartbeat"
log "SESSION ALIVE. Log=$LOG"
