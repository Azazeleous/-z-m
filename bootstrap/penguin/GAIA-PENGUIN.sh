#!/usr/bin/env bash
# [SS][TDOC-UNIVERSAL-TEMPLATE-vFINAL][GAIA-PENGUIN-BOOTSTRAP-V1]
# The Architect / Nexus / Cryptic News LLC
# Chromebook Crostini (penguin) — Debian/Linux bootstrap for Azazel + NEXUS.
set -Eeuo pipefail
umask 077

AE="${AE:-$HOME/Æ}"
ROOT="${NEXUS_REPO:-$AE/NEXUS}"
INSTALL_DEPS=0
START_BRIDGE=0

usage(){
  cat <<'USAGE'
GAIA-PENGUIN.sh [--install-deps] [--start-bridge] [--help]
  --install-deps  Install baseline Debian tools using apt (explicit opt-in).
  --start-bridge  Start the NEXUS bridge on 127.0.0.1:6080 (explicit opt-in).
  --help          Show this help.

Node.js 20+ is required for the NEXUS bridge and CLI. This script does not add
third-party apt repositories or install Node.js automatically.
USAGE
}
for arg in "$@"; do
  case "$arg" in
    --install-deps) INSTALL_DEPS=1 ;;
    --start-bridge) START_BRIDGE=1 ;;
    --help|-h) usage; exit 0 ;;
    *) printf 'Unknown option: %s\n' "$arg" >&2; usage; exit 2 ;;
  esac
done

STAMP="$(date +%Y%m%d_%H%M%S)"
mkdir -p "$AE/logs"
LOG="$AE/logs/gaia-penguin_${STAMP}.log"
log(){ printf '[%s] %s\n' "$(date -Is)" "$*" | tee -a "$LOG"; }
fail(){ log "ERROR: $*"; log "No existing checkout or profile was deleted."; exit 1; }

[[ "$(uname -s)" == "Linux" ]] || fail "This bootstrap targets Linux/Crostini."
if [[ -r /etc/os-release ]]; then
  . /etc/os-release
  log "Detected OS: ${PRETTY_NAME:-Linux}"
fi

if [[ "$INSTALL_DEPS" == "1" ]]; then
  command -v apt-get >/dev/null 2>&1 || fail "apt-get not found; --install-deps is Debian-specific."
  if [[ "$(id -u)" -eq 0 ]]; then
    APT=(apt-get)
  else
    command -v sudo >/dev/null 2>&1 || fail "sudo is required for --install-deps."
    APT=(sudo apt-get)
  fi
  "${APT[@]}" update
  "${APT[@]}" install -y git curl ca-certificates jq unzip zip rsync ripgrep tmux python3
fi

command -v git >/dev/null 2>&1 || fail "Git is required. Install with: sudo apt-get install git"
mkdir -p "$(dirname "$ROOT")"
if [[ ! -d "$ROOT/.git" ]]; then
  if [[ -e "$ROOT" ]] && [[ -n "$(find "$ROOT" -mindepth 1 -maxdepth 1 -print -quit 2>/dev/null)" ]]; then
    fail "Target exists and is not a Git checkout: $ROOT. Move it yourself or set NEXUS_REPO to another path."
  fi
  log "Cloning Azazeleous/-z-m into $ROOT"
  git clone --filter=blob:none --branch "${NEXUS_REF:-main}" --single-branch \
    https://github.com/Azazeleous/-z-m.git "$ROOT"
fi

REMOTE="$(git -C "$ROOT" remote get-url origin 2>/dev/null || true)"
case "$REMOTE" in
  https://github.com/Azazeleous/-z-m.git|https://github.com/Azazeleous/-z-m|git@github.com:Azazeleous/-z-m.git|ssh://git@github.com/Azazeleous/-z-m.git) ;;
  *) fail "Origin is not the canonical Azazeleous/-z-m repository: ${REMOTE:-missing}. No pull was attempted." ;;
esac

export AE ROOT
export NEXUS_REPO="$ROOT"
export NEXUS_URL="http://127.0.0.1:6080"
export NEXUS_DATA_DIR="$AE/data/nexus"
log "Reconciling profile and Git hooks."
bash "$ROOT/bootstrap/penguin/post-pull.sh" --bootstrap

NODE_MAJOR=0
if command -v node >/dev/null 2>&1; then
  NODE_MAJOR="$(node -p 'Number(process.versions.node.split(".")[0])' 2>/dev/null || printf '0')"
  log "Node.js version: $(node --version)"
else
  log "WARN: Node.js missing. Install Node.js 20+ to enable nx and the bridge."
fi
if (( NODE_MAJOR < 20 )); then
  log "WARN: Node.js 20+ is required; profile and Git hooks are configured, bridge remains stopped."
else
  node "$ROOT/tools/nx.mjs" doctor || log "WARN: nx doctor reported an incomplete service state."
fi

if [[ "$START_BRIDGE" == "1" ]]; then
  (( NODE_MAJOR >= 20 )) || fail "--start-bridge requires Node.js 20+."
  command -v curl >/dev/null 2>&1 || fail "--start-bridge requires curl; install it and retry."
  if curl -fsS --max-time 2 "$NEXUS_URL/health" >/dev/null 2>&1; then
    log "NEXUS bridge already healthy on 127.0.0.1:6080."
  else
    log "Starting NEXUS bridge on loopback only."
    (cd "$ROOT" && nohup node core/bridge/server.mjs >>"$LOG" 2>&1 </dev/null &)
    READY=0
    for _ in $(seq 1 15); do
      if curl -fsS --max-time 2 "$NEXUS_URL/health" >/dev/null 2>&1; then READY=1; break; fi
      sleep 1
    done
    (( READY == 1 )) || fail "Bridge did not pass health check. Inspect $LOG."
    log "NEXUS bridge healthy on 127.0.0.1:6080."
  fi
fi

log "GAIA Penguin bootstrap complete."
log "Next: source ~/.bashrc && nx doctor"
log "Pull updates safely with: nx sync (or git pull --ff-only; post-merge hook configures profile)."
log "SESSION ALIVE — log=$LOG"
