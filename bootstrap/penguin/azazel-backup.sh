#!/usr/bin/env bash
# [SS][AZAZEL-PROFILE-BACKUP-V1]
# Create a local, redacted profile snapshot plus a SHA-256 inventory of the Æ tree.
# Never uploads the archive. Never includes SSH keys, cloud credentials, or .env files.
set -Eeuo pipefail
umask 077

AE="${AE:-$HOME/Æ}"
ROOT="${NEXUS_REPO:-$AE/NEXUS}"
INCLUDE_HISTORY=0
for arg in "$@"; do
  case "$arg" in
    --include-history) INCLUDE_HISTORY=1 ;;
    --help|-h)
      printf 'Usage: azazel-backup [--include-history]\nDefault: profile/config snapshot + full Æ file hash inventory.\n'
      exit 0
      ;;
    *) printf 'Unknown option: %s\n' "$arg" >&2; exit 2 ;;
  esac
done

STAMP="$(date +%Y%m%d_%H%M%S)"
OUT_DIR="$AE/artifacts/azazel-backups"
mkdir -p "$OUT_DIR" "$AE/artifacts" "$AE/logs"
STAGE="$(mktemp -d "$AE/artifacts/dotfiles_${STAMP}_XXXXXX")"
ARCHIVE="$OUT_DIR/azazel-profile-$STAMP.tar.gz"
MANIFEST="$STAGE/MANIFEST.txt"

printf 'AZAZEL PROFILE BACKUP\ncreated=%s\nhome=%s\nAE=%s\nrepository=%s\n' \
  "$(date -Is)" "$HOME" "$AE" "$ROOT" > "$STAGE/README.txt"
printf 'status\tpath\n' > "$MANIFEST"

copy_redacted(){
  local source="$1" relative="$2" destination="$STAGE/$relative"
  if [[ -f "$source" && ! -L "$source" ]]; then
    mkdir -p "$(dirname "$destination")"
    sed -E \
      -e '/(API[_-]?KEY|ACCESS[_-]?TOKEN|REFRESH[_-]?TOKEN|CLIENT[_-]?SECRET|TOKEN|SECRET|PASSWORD|PASSWD|PRIVATE[_-]?KEY|BEARER|CREDENTIAL)/I s/([=:][[:space:]]*).*/\1<REDACTED>/' \
      -e 's/(sk-[A-Za-z0-9_-]{16,}|gh[pousr]_[A-Za-z0-9_]{20,}|github_pat_[A-Za-z0-9_]{20,}|AIza[A-Za-z0-9_-]{20,}|ya29\.[A-Za-z0-9_-]{20,})/<REDACTED>/g' \
      "$source" > "$destination"
    printf 'INCLUDED_REDACTED\t%s\n' "$source" >> "$MANIFEST"
  else
    printf 'MISSING_OR_NOT_REGULAR\t%s\n' "$source" >> "$MANIFEST"
  fi
}

# Historical profile set, plus the current login variants.
for name in .bashrc .bash_profile .profile .bash_aliases .active_profile .aether_profile .zshrc; do
  copy_redacted "$HOME/$name" "home/$name"
done
copy_redacted "$HOME/.config/azazel/environment" "home/.config/azazel/environment"
copy_redacted "$AE/config/env.sh" "ae/config/env.sh"
copy_redacted "$AE/bin/gemini" "ae/bin/gemini"
copy_redacted "$ROOT/profiles/azazel/azazel.bash" "repository/profiles/azazel/azazel.bash"
copy_redacted "$ROOT/bootstrap/penguin/GAIA-PENGUIN.sh" "repository/bootstrap/penguin/GAIA-PENGUIN.sh"
copy_redacted "$ROOT/bootstrap/penguin/post-pull.sh" "repository/bootstrap/penguin/post-pull.sh"
copy_redacted "$ROOT/bootstrap/penguin/azazel-backup.sh" "repository/bootstrap/penguin/azazel-backup.sh"
copy_redacted "$ROOT/tools/nx.mjs" "repository/tools/nx.mjs"
copy_redacted "$ROOT/package.json" "repository/package.json"
copy_redacted "$ROOT/ecosystem/PROJECT_REGISTRY.json" "repository/ecosystem/PROJECT_REGISTRY.json"
copy_redacted "$ROOT/ecosystem/WORKFLOW_REGISTRY.json" "repository/ecosystem/WORKFLOW_REGISTRY.json"
copy_redacted "$ROOT/docs/AZAZEL_ERA_RECOVERY_AND_PENGUIN.md" "repository/docs/AZAZEL_ERA_RECOVERY_AND_PENGUIN.md"
copy_redacted "$ROOT/docs/RECOVERED_AZAZEL_COMMAND_CATALOG.md" "repository/docs/RECOVERED_AZAZEL_COMMAND_CATALOG.md"

if [[ "$INCLUDE_HISTORY" == "1" ]]; then
  copy_redacted "$HOME/.eternal_history" "history/.eternal_history"
  copy_redacted "$AE/diary/azazel/eternal_history.log" "history/eternal_history.log"
else
  printf 'EXCLUDED_BY_DEFAULT\tcommand histories (use --include-history after reviewing privacy risk)\n' >> "$MANIFEST"
fi

{
  printf 'git_branch=%s\n' "$(git -C "$ROOT" branch --show-current 2>/dev/null || printf unknown)"
  printf 'git_commit=%s\n' "$(git -C "$ROOT" rev-parse HEAD 2>/dev/null || printf unknown)"
  REMOTE="$(git -C "$ROOT" remote get-url origin 2>/dev/null || printf unknown)"
  REMOTE_SAFE="$(printf '%s' "$REMOTE" | sed -E 's#(https?://)[^/@]+@#\1#')"
  printf 'git_origin=%s\n' "$REMOTE_SAFE"
  printf 'git_hooks_path=%s\n' "$(git -C "$ROOT" config --local --get core.hooksPath 2>/dev/null || printf unset)"
} >> "$STAGE/README.txt"

# Hash every regular file under Æ without copying the entire workspace into this profile archive.
# Exclude the archive destination, temporary staging, and Git internals.
find "$AE" \
  -path "$OUT_DIR" -prune -o \
  -path "$AE/tmp" -prune -o \
  -path "$ROOT/.git" -prune -o \
  -type f -print0 |
  sort -z |
  xargs -0 -r sha256sum > "$STAGE/AE_FILE_INVENTORY.sha256"

(
  cd "$STAGE"
  find . -type f ! -name 'MANIFEST.sha256' -print0 | sort -z | xargs -0 -r sha256sum > MANIFEST.sha256
)
tar -czf "$ARCHIVE" -C "$STAGE" .
sha256sum "$ARCHIVE" > "$ARCHIVE.sha256"
ARCHIVE_HASH="$(awk '{print $1}' "$ARCHIVE.sha256")"
if [[ "$INCLUDE_HISTORY" == "1" ]]; then HISTORY_JSON=true; else HISTORY_JSON=false; fi
mkdir -p "$AE"
printf '{"schema_version":"1.0.0","event":"azazel.profile.backup","timestamp":"%s","snapshot":"%s","archive":"%s","sha256":"%s","history_included":%s}\n' \
  "$(date -Is)" "$STAGE" "$ARCHIVE" "$ARCHIVE_HASH" "$HISTORY_JSON" >> "$AE/ledger.appendonly"

printf '[AZAZEL] Snapshot folder: %s\n' "$STAGE"
printf '[AZAZEL] Backup archive: %s\n' "$ARCHIVE"
printf '[AZAZEL] SHA-256: %s\n' "$ARCHIVE_HASH"
printf '[AZAZEL] File inventory: %s/AE_FILE_INVENTORY.sha256\n' "$STAGE"
printf '[AZAZEL] No upload performed. Inspect the archive before moving it elsewhere.\n'
printf '[AZAZEL] SESSION ALIVE\n'
