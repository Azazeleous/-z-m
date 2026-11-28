#!/data/data/com.termux/files/usr/bin/bash
# [SS][TDOC-META-WRAPPER-V14-§-TERMUX-GAIA-OMNI-NODE]
# Copyright: The Architect / Nexus / Cryptic News LLC
# Project: The Nexus Generation: GaiaSSoul | SERIES: The Nexus of Gaia
# Samsung Galaxy A15 / Termux. Safe, idempotent, loopback-first.
set +e
umask 077
AE="${AE:-$HOME/Æ}"; ROOT="${NEXUS_REPO:-$AE/NEXUS}"
TDOC_NAME=tdoc-termux-gaia-omni-v14
TDOC_DIR="$AE/autonomous"; LOG_DIR="$AE/logs"; LEDGER="$AE/ledger.appendonly"
mkdir -p "$TDOC_DIR" "$LOG_DIR" "$AE/bin" "$AE/remedy" "$AE/cloud/NexusDrive" "$AE/src" "$AE/system" "$AE/docs" "$AE/downloads" "$AE/tmp" 2>/dev/null
LOG="$LOG_DIR/ss_activity_$(date +%Y%m%d).log"
log(){ printf '[%s] %s\n' "$(date '+%F %T')" "$*" | tee -a "$LOG"; }
run(){ "$@" >>"$LOG" 2>&1; local rc=$?; [ "$rc" -eq 0 ] || log "WARN rc=$rc: $*"; return "$rc"; }
log "GAIA Termux V14 starting."
if ! command -v pkg >/dev/null 2>&1; then log "Termux pkg unavailable; no changes made."; return 0 2>/dev/null || true; fi
run pkg update -y
run pkg install -y git nodejs-lts python openssh curl wget jq unzip zip tar rsync tmux ripgrep fzf neovim micro termux-api termux-tools
PROFILE="$HOME/.bashrc"; touch "$PROFILE"
if ! grep -Fq '# >>> AZAZELEOUS NEXUS PROFILE V14 >>>' "$PROFILE"; then
 cp -p "$PROFILE" "$PROFILE.nexus-backup.$(date +%s)" 2>/dev/null
 cat >>"$PROFILE" <<'PROFILE_EOF'

# >>> AZAZELEOUS NEXUS PROFILE V14 >>>
export AE="${AE:-$HOME/Æ}"
export NEXUS_HOME="${NEXUS_HOME:-$AE}"
export NEXUS_REPO="${NEXUS_REPO:-$AE/NEXUS}"
export PATH="$AE/bin:$AE/autonomous:$PATH"
alias nx-health='curl -fsS http://127.0.0.1:6080/health'
alias nx-projects='curl -fsS http://127.0.0.1:6080/api/projects'
alias nx-workflows='curl -fsS http://127.0.0.1:6080/api/workflows'
alias nx-events='curl -fsS "http://127.0.0.1:6080/api/events?limit=25"'
# <<< AZAZELEOUS NEXUS PROFILE V14 <<<
PROFILE_EOF
 log "Profile block installed with backup."
else log "Profile block already present."; fi
if [ ! -d "$ROOT/.git" ]; then
 mkdir -p "$(dirname "$ROOT")"
 run git clone --filter=blob:none https://github.com/Azazeleous/-z-m.git "$ROOT"
else
 run git -C "$ROOT" fetch --all --prune
 run git -C "$ROOT" pull --ff-only
fi
if [ -d "$ROOT/.git" ] && command -v node >/dev/null 2>&1; then
 if ! curl -fsS --max-time 2 http://127.0.0.1:6080/health >/dev/null 2>&1; then
  (cd "$ROOT" && NEXUS_HOST=127.0.0.1 NEXUS_PORT=6080 nohup node core/bridge/server.mjs >>"$LOG" 2>&1 </dev/null &)
  sleep 2
 fi
 curl -fsS --max-time 3 http://127.0.0.1:6080/health >/dev/null 2>&1 && log "Bridge healthy on loopback:6080" || log "WARN bridge health failed; inspect $LOG"
else log "WARN repo or Node.js unavailable."; fi
cat >"$AE/bin/nx" <<'SHIM'
#!/data/data/com.termux/files/usr/bin/bash
ROOT="${NEXUS_REPO:-$HOME/Æ/NEXUS}"
exec node "$ROOT/tools/nx.mjs" "$@"
SHIM
chmod 700 "$AE/bin/nx"
HASH=""; [ -f "$ROOT/bootstrap/termux/GAIA-TERMUX-V14.sh" ] && HASH="$(sha256sum "$ROOT/bootstrap/termux/GAIA-TERMUX-V14.sh" | awk '{print $1}')"
TS="$(date +%s)"; VER="$(grep -c '^TDOC:' "$LEDGER" 2>/dev/null)"; VER=$((${VER:-0}+1))
printf 'TDOC:%s:%s:%s\n' "$TDOC_NAME" "$HASH" "$TS" >>"$LEDGER"
printf '%s %s 0\n' "$VER" "$TS" >>"$AE/behavior.db"
printf 'TDOC: %s\nVersion: %s\nSHA256: %s\nTimestamp: %s\n' "$TDOC_NAME" "$VER" "$HASH" "$(date -Is)" >"$AE/remedy/remedy-$TDOC_NAME-v$VER.card"
cp "$AE/remedy/remedy-$TDOC_NAME-v$VER.card" "$AE/cloud/NexusDrive/" 2>/dev/null
log "V14 complete. Run: source ~/.bashrc; nx doctor"
log "Session remains alive. Log=$LOG"
return 0 2>/dev/null || true
