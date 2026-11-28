#!/data/data/com.termux/files/usr/bin/bash
# [SS][TDOC-META-WRAPPER-V13-§-TERMUX-GAIA-ARCHIVE-FORGE]
# Nexus Archive Forge — safe profile bootstrap and user-selected ZIP extraction.
# Does not execute archive contents, install archive payloads, or bypass Android permissions.
set +e
umask 077
LOG_DIR="$HOME/Æ/logs"; mkdir -p "$LOG_DIR" "$HOME/Æ"/{bin,downloads,docs,system,tmp,ledger}
LOG="$LOG_DIR/archive_forge_$(date +%Y%m%d).log"
say(){ printf '[%s] %s\n' "$(date '+%F %T')" "$*" | tee -a "$LOG"; }
fail(){ say "ERROR: $*"; }
say "NEXUS ARCHIVE FORGE starting"

# Dependencies are limited to standard Termux packages. Package installation is opt-in.
for c in bash find unzip sha256sum; do
  command -v "$c" >/dev/null 2>&1 || say "Missing command: $c"
done
if ! command -v unzip >/dev/null 2>&1; then
  say "Install unzip explicitly with: pkg install unzip"
fi

# Backup shell startup files before adding an idempotent profile hook.
PROFILE="$HOME/.bashrc"
[ -f "$PROFILE" ] || : > "$PROFILE"
STAMP="$(date +%Y%m%d_%H%M%S)"
cp -p "$PROFILE" "$PROFILE.nexus-backup.$STAMP" 2>/dev/null
MARKER="# >>> NEXUS-GAIA-PROFILE >>>"
if ! grep -Fq "$MARKER" "$PROFILE"; then
cat >> "$PROFILE" <<'PROFILE_EOF'

# >>> NEXUS-GAIA-PROFILE >>>
export AE="${AE:-$HOME/Æ}"
export NEXUS_HOME="${NEXUS_HOME:-$AE}"
for _nexus_dir in "$AE/bin" "$AE/autonomous" "$AE/system"; do
  [ -d "$_nexus_dir" ] && case ":$PATH:" in *":$_nexus_dir:"*) ;; *) PATH="$_nexus_dir:$PATH";; esac
done
export PATH
unset _nexus_dir
# <<< NEXUS-GAIA-PROFILE <<<
PROFILE_EOF
  say "Added idempotent ~/.bashrc profile block; backup: $PROFILE.nexus-backup.$STAMP"
else
  say "Profile block already present; no duplicate added"
fi

# Request shared-storage permission only through Android's official Termux helper.
if command -v termux-setup-storage >/dev/null 2>&1 && [ ! -d "$HOME/storage/shared" ]; then
  say "Shared storage not mounted. Run termux-setup-storage and approve Android permission."
fi

SCAN_ROOTS=()
[ -d "$HOME/storage/shared" ] && SCAN_ROOTS+=("$HOME/storage/shared")
[ -d "$HOME/Æ/downloads" ] && SCAN_ROOTS+=("$HOME/Æ/downloads")
[ -d "$HOME/downloads" ] && SCAN_ROOTS+=("$HOME/downloads")
if [ "${#SCAN_ROOTS[@]}" -eq 0 ]; then
  say "No accessible scan roots. Grant Termux storage permission and rerun."
  say "SESSION ALIVE — no archives extracted."
  return 0 2>/dev/null || true
fi

CANDIDATES="$HOME/Æ/tmp/nexus_zip_candidates.txt"
: > "$CANDIDATES"
for root in "${SCAN_ROOTS[@]}"; do
  find "$root" -type f -iname '*.zip' -print 2>/dev/null >> "$CANDIDATES"
done
COUNT="$(wc -l < "$CANDIDATES" | tr -d ' ')"
say "Found $COUNT ZIP archive(s) in accessible roots."
if [ "$COUNT" -eq 0 ]; then say "Nothing to extract. SESSION ALIVE."; return 0 2>/dev/null || true; fi
nl -w2 -s') ' "$CANDIDATES"
printf '\nSelect archive number to inspect/extract (blank cancels): '
IFS= read -r PICK
case "$PICK" in ''|*[!0-9]*) say "Cancelled."; return 0 2>/dev/null || true;; esac
ARCHIVE="$(sed -n "${PICK}p" "$CANDIDATES")"
[ -n "$ARCHIVE" ] && [ -f "$ARCHIVE" ] || { fail "Invalid selection"; return 0 2>/dev/null || true; }
say "Selected: $ARCHIVE"
sha256sum "$ARCHIVE" | tee -a "$LOG"
command -v unzip >/dev/null 2>&1 || { fail "unzip is required"; return 0 2>/dev/null || true; }

# Reject path traversal, absolute paths, and symlinks before extraction.
if unzip -Z -1 "$ARCHIVE" 2>/dev/null | awk '
  /^\// || /^[A-Za-z]:/ {bad=1}
  {n=split($0,a,"/"); for(i=1;i<=n;i++) if(a[i]=="..") bad=1}
  END{exit bad?0:1}'; then
  fail "Archive contains unsafe absolute/traversal paths; extraction refused."
  return 0 2>/dev/null || true
fi
if unzip -Z -v "$ARCHIVE" 2>/dev/null | grep -qi 'Unix file attributes.*120000'; then
  fail "Archive may contain symlink entries; inspect manually. Extraction refused."
  return 0 2>/dev/null || true
fi
DEST_ROOT="$HOME/Æ/downloads/extracted"
mkdir -p "$DEST_ROOT"
BASE="$(basename "$ARCHIVE" .zip | tr -cd 'A-Za-z0-9._-')"
DEST="$DEST_ROOT/${BASE}_$(date +%Y%m%d_%H%M%S)"
mkdir -p "$DEST"
printf 'Extract to isolated folder %s ? [y/N] ' "$DEST"
IFS= read -r CONFIRM
case "$CONFIRM" in y|Y|yes|YES) ;; *) say "User cancelled extraction"; rmdir "$DEST" 2>/dev/null; return 0 2>/dev/null || true;; esac
if unzip -n "$ARCHIVE" -d "$DEST" >> "$LOG" 2>&1; then
  find "$DEST" -type f -print0 | sort -z | xargs -0 -r sha256sum > "$DEST/SHA256SUMS"
  say "Extraction complete: $DEST"
  say "Contents were not executed. Review README/install instructions manually."
else
  fail "Unzip returned an error. Inspect log: $LOG"
fi
say "SESSION ALIVE — inspect result and ledger log: $LOG"
