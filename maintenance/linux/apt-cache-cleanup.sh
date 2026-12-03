#!/usr/bin/env bash
# [SS][TDOC-UNIVERSAL-TEMPLATE-vFINAL][NEXUS-APT-CACHE-MAINTENANCE]
# Debian/Ubuntu maintenance utility. Preview by default; --apply required to mutate.
set -Eeuo pipefail
umask 077

ARCHIVES="/var/cache/apt/archives"
LOG_DIR="/var/log/nexus"
LOG="$LOG_DIR/apt-cache-cleanup.log"
APPLY=0

usage(){ printf 'Usage: sudo %s [--apply] [--help]\n' "$0"; }
case "${1:-}" in
  --apply) APPLY=1 ;;
  --help|-h) usage; exit 0 ;;
  "") ;;
  *) usage >&2; exit 2 ;;
esac

[[ "$(id -u)" -eq 0 ]] || { echo "ERROR: run with sudo/root." >&2; exit 1; }
command -v apt-get >/dev/null 2>&1 || { echo "ERROR: apt-get not found; Debian/Ubuntu only." >&2; exit 1; }
[[ -d "$ARCHIVES" ]] || { echo "ERROR: archive directory missing: $ARCHIVES" >&2; exit 1; }
mkdir -p "$LOG_DIR"
touch "$LOG"
chmod 600 "$LOG" 2>/dev/null || true
log(){ printf '[%s] %s\n' "$(date -Is)" "$*" | tee -a "$LOG"; }

if command -v flock >/dev/null 2>&1; then
  mkdir -p /run/lock
  exec 9>/run/lock/nexus-apt-cache-cleanup.lock
  flock -n 9 || { log "Another Nexus APT cleanup is running."; exit 1; }
fi

log "APT archive usage before: $(du -sh "$ARCHIVES" | awk '{print $1}')"
DEB_COUNT="$(find "$ARCHIVES" -maxdepth 1 -type f -name '*.deb' -printf '.' | wc -c | tr -d ' ')"
log "Cached top-level .deb files: $DEB_COUNT"
if (( APPLY == 0 )); then
  log "PREVIEW ONLY. No files or package state changed."
  log "To apply: sudo $0 --apply"
  log "Scope: apt-get clean + apt-get autoclean. No apt update, package removal, dpkg edits, or partial-directory deletion."
  exit 0
fi

log "Applying apt-get clean"
apt-get clean >>"$LOG" 2>&1
log "Applying apt-get autoclean"
apt-get autoclean -y >>"$LOG" 2>&1
log "APT archive usage after: $(du -sh "$ARCHIVES" | awk '{print $1}')"
log "APT cache cleanup completed; log=$LOG"
