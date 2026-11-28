#!/data/data/com.termux/files/usr/bin/bash
# [SS][TDOC-META-WRAPPER-V13-§-GAIA-TERMUX]
# Samsung Galaxy / Termux — shared NEXUS profile bootstrap
set +e
umask 077
ROOT="${NEXUS_REPO:-$HOME/Æ/NEXUS}"
LOGDIR="$HOME/Æ/logs"; mkdir -p "$LOGDIR" "$HOME/Æ"/{bin,autonomous,system,docs,downloads,tmp,ledger}
LOG="$LOGDIR/gaia-termux-$(date +%Y%m%d-%H%M%S).log"
log(){ printf '[%s] %s\n' "$(date '+%F %T')" "$*" | tee -a "$LOG"; }
log "GAIA TERMUX bootstrap; repo=$ROOT"
for cmd in node git curl; do command -v "$cmd" >/dev/null 2>&1 || log "Missing optional/runtime dependency: $cmd"; done
if ! command -v node >/dev/null 2>&1; then log "Install Node.js with: pkg install nodejs-lts"; fi
if ! command -v git >/dev/null 2>&1; then log "Install Git with: pkg install git"; fi
PROFILE="$HOME/.bashrc"; touch "$PROFILE"
if ! grep -Fq '# >>> AZAZELEOUS NEXUS PROFILE >>>' "$PROFILE"; then
  cp -p "$PROFILE" "$PROFILE.nexus-backup.$(date +%s)" 2>/dev/null
  cat >> "$PROFILE" <<'PROFILE_EOF'

# >>> AZAZELEOUS NEXUS PROFILE >>>
export AE="${AE:-$HOME/Æ}"
export NEXUS_HOME="${NEXUS_HOME:-$AE}"
export PATH="$AE/bin:$AE/autonomous:$PATH"
alias nx-health='curl -fsS http://127.0.0.1:6080/health'
alias nx-projects='curl -fsS http://127.0.0.1:6080/api/projects'
alias nx-workflows='curl -fsS http://127.0.0.1:6080/api/workflows'
# <<< AZAZELEOUS NEXUS PROFILE <<<
PROFILE_EOF
  log "Termux profile block installed with backup."
else log "Termux profile block already exists."; fi
if ! grep -Fq '# >>> NEXUS OMNIAUDIO COMMANDS >>>' "$PROFILE"; then
  cp -p "$PROFILE" "$PROFILE.nexus-backup-audio.$(date +%s)" 2>/dev/null
  cat >> "$PROFILE" <<'AUDIO_PROFILE_EOF'

# >>> NEXUS OMNIAUDIO COMMANDS >>>
export NEXUS_REPO="${NEXUS_REPO:-$HOME/Æ/NEXUS}"
nx-audio() { node "$NEXUS_REPO/audio/bin/nx-audio.mjs" "$@"; }
omniava() { nx-audio ui; }
abracadabra() { nx-audio ui; }
# <<< NEXUS OMNIAUDIO COMMANDS <<<
AUDIO_PROFILE_EOF
  log "Omniaudio command functions installed."
else log "Omniaudio command functions already present."; fi
if [ ! -d "$ROOT/.git" ]; then
  log "Repository not found at $ROOT."
  log "Clone with: git clone https://github.com/Azazeleous/-z-m.git \"$ROOT\""
  log "Grant Android shared storage only when needed: termux-setup-storage"
  return 0 2>/dev/null || true
fi
if ! command -v node >/dev/null 2>&1; then log "Cannot launch bridge without Node.js."; return 0 2>/dev/null || true; fi
if curl -fsS --max-time 2 http://127.0.0.1:6080/health >/dev/null 2>&1; then
  log "NEXUS bridge already healthy on 127.0.0.1:6080"
else
  (cd "$ROOT" && NEXUS_HOST=127.0.0.1 NEXUS_PORT=6080 nohup node core/bridge/server.mjs >> "$LOG" 2>&1 </dev/null &)
  sleep 2
  curl -fsS --max-time 3 http://127.0.0.1:6080/health >> "$LOG" 2>&1 && log "NEXUS bridge health check passed." || log "Bridge did not pass health check; inspect $LOG"
fi
log "GAIA TERMUX bootstrap complete. Session remains open. Log=$LOG"
