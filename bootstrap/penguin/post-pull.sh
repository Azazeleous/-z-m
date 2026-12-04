#!/usr/bin/env bash
# [SS][AZAZEL-PENGUIN-POST-PULL-V1]
# Safe, idempotent local configuration reconciliation after a successful Git pull.
# No package installs, network fetches, service starts, credential reads, or Git pulls.
set -Eeuo pipefail
umask 077

CONFIG_DIR="$HOME/.config/azazel"
if [[ -r "$CONFIG_DIR/environment" ]]; then
  . "$CONFIG_DIR/environment"
fi
GIT_ROOT="$(git rev-parse --show-toplevel 2>/dev/null || true)"
ROOT="${GIT_ROOT:-${NEXUS_REPO:-}}"
[[ -n "$ROOT" && -d "$ROOT" ]] || { printf '[NEXUS] Cannot resolve repository root.\n' >&2; exit 1; }
ROOT="$(cd "$ROOT" && pwd -P)"
AE="${AE:-$HOME/Æ}"
LOG_DIR="$AE/logs"
STAMP="$(date +%Y%m%d_%H%M%S)"
LOG="$LOG_DIR/penguin-post-pull_${STAMP}.log"
PROFILE_SOURCE="$ROOT/profiles/azazel/azazel.bash"
PROFILE_LINK="$CONFIG_DIR/profile.bash"

mkdir -p "$LOG_DIR" "$AE/archive" "$AE/artifacts" "$AE/autonomous" "$AE/bin" "$AE/build" \
  "$AE/cloud/NexusDrive" "$AE/config" "$AE/profiles/azazel" "$AE/data" "$AE/data/nexus" "$AE/diary/azazel" "$AE/docs" \
  "$AE/downloads" "$AE/logs" "$AE/memory" "$AE/nexus" "$AE/projects" "$AE/remedy" \
  "$AE/service" "$AE/system" "$AE/tmp" "$AE/ui"
log(){ printf '[%s] %s\n' "$(date -Is)" "$*" | tee -a "$LOG"; }
backup_file(){
  local file="$1"
  [[ -f "$file" && ! -L "$file" ]] || return 0
  cp -p "$file" "$AE/archive/$(basename "$file").pre-azazel-$STAMP"
}

[[ -f "$PROFILE_SOURCE" ]] || { log "ERROR: missing profile source: $PROFILE_SOURCE"; exit 1; }
mkdir -p "$CONFIG_DIR"
ENV_FILE="$CONFIG_DIR/environment"
ENV_TMP="$(mktemp "$ENV_FILE.tmp.XXXXXX")"
{
  printf 'export AE=%q\n' "$AE"
  printf 'export NEXUS_REPO=%q\n' "$ROOT"
  printf 'export NEXUS_URL=%q\n' "http://127.0.0.1:6080"
  printf 'export NEXUS_DATA_DIR=%q\n' "$AE/data/nexus"
} > "$ENV_TMP"
chmod 600 "$ENV_TMP"
if [[ -L "$ENV_FILE" ]]; then
  mv "$ENV_FILE" "$ENV_FILE.symlink-backup-$STAMP"
fi
if ! cmp -s "$ENV_TMP" "$ENV_FILE" 2>/dev/null; then
  backup_file "$ENV_FILE"
  mv -f "$ENV_TMP" "$ENV_FILE"
  log "Persisted local AE and NEXUS_REPO paths in $ENV_FILE."
else
  rm -f "$ENV_TMP"
fi
if [[ -L "$PROFILE_LINK" ]]; then
  CURRENT_PROFILE_LINK="$(readlink "$PROFILE_LINK")"
  if [[ "$CURRENT_PROFILE_LINK" != "$PROFILE_SOURCE" ]]; then mv "$PROFILE_LINK" "$PROFILE_LINK.symlink-backup-$STAMP"; fi
elif [[ -e "$PROFILE_LINK" ]]; then
  backup_file "$PROFILE_LINK"
  mv "$PROFILE_LINK" "$PROFILE_LINK.pre-azazel-$STAMP"
fi
ln -sfn "$PROFILE_SOURCE" "$PROFILE_LINK"

LEGACY_PROFILE="$AE/profiles/azazel/bash.rc"
if [[ -L "$LEGACY_PROFILE" ]]; then
  CURRENT_LEGACY_PROFILE="$(readlink "$LEGACY_PROFILE")"
  if [[ "$CURRENT_LEGACY_PROFILE" != "$PROFILE_SOURCE" ]]; then mv "$LEGACY_PROFILE" "$LEGACY_PROFILE.symlink-backup-$STAMP"; fi
elif [[ -e "$LEGACY_PROFILE" ]]; then
  backup_file "$LEGACY_PROFILE"
  mv "$LEGACY_PROFILE" "$LEGACY_PROFILE.pre-azazel-$STAMP"
fi
ln -sfn "$PROFILE_SOURCE" "$LEGACY_PROFILE"

BASHRC="$HOME/.bashrc"
if [[ -L "$BASHRC" ]]; then
  log "~/.bashrc is a symlink; left unchanged. Add the profile source to its target if needed."
else
  touch "$BASHRC"
  if ! grep -Fq '# >>> AZAZEL NEXUS PROFILE >>>' "$BASHRC"; then
    backup_file "$BASHRC"
    cat >> "$BASHRC" <<'PROFILE_BLOCK'

# >>> AZAZEL NEXUS PROFILE >>>
[ -f "$HOME/.config/azazel/profile.bash" ] && . "$HOME/.config/azazel/profile.bash"
# <<< AZAZEL NEXUS PROFILE <<<
PROFILE_BLOCK
    log "Installed idempotent profile loader in ~/.bashrc."
  else
    log "Profile loader already present in ~/.bashrc."
  fi
fi

# Back up pre-existing wrappers (including symlinks) before managed replacement.
write_managed(){
  local target="$1" marker="$2"
  if [[ -L "$target" ]]; then
    mv "$target" "$target.symlink-backup-$STAMP"
  elif [[ -e "$target" ]] && ! grep -Fq "$marker" "$target" 2>/dev/null; then
    backup_file "$target"
  fi
}

write_managed "$AE/config/env.sh" 'AZAZEL_PENGUIN_MANAGED'
cat > "$AE/config/env.sh" <<'LEGACY_ENV'
#!/usr/bin/env bash
# AZAZEL_PENGUIN_MANAGED
[ -r "$HOME/.config/azazel/environment" ] && . "$HOME/.config/azazel/environment"
AE_ROOT="${AE_ROOT:-${AE:-$HOME/Æ}}"
AE="${AE:-$AE_ROOT}"
NEXUS_HOME="${NEXUS_HOME:-$AE_ROOT}"
NEXUS_REPO="${NEXUS_REPO:-$AE_ROOT/NEXUS}"
NEXUS_DATA_DIR="${NEXUS_DATA_DIR:-$AE_ROOT/data/nexus}"
export AE_ROOT AE NEXUS_HOME NEXUS_REPO NEXUS_DATA_DIR
case ":${PATH:-}:" in *":$AE_ROOT/bin:"*) ;; *) PATH="$AE_ROOT/bin:$PATH" ;; esac
case ":${PATH:-}:" in *":$AE_ROOT/autonomous:"*) ;; *) PATH="$AE_ROOT/autonomous:$PATH" ;; esac
export PATH
LEGACY_ENV
chmod 600 "$AE/config/env.sh"

if [[ -x "$AE/bin/gemini" ]] && ! grep -Fq 'AZAZEL_PENGUIN_MANAGED' "$AE/bin/gemini" 2>/dev/null; then
  log "Existing executable $AE/bin/gemini preserved; no provider CLI was replaced."
else
  write_managed "$AE/bin/gemini" 'AZAZEL_PENGUIN_MANAGED'
  cat > "$AE/bin/gemini" <<'GEMINI_WRAPPER'
#!/usr/bin/env bash
# AZAZEL_PENGUIN_MANAGED
[ -r "$HOME/.config/azazel/environment" ] && . "$HOME/.config/azazel/environment"
AE="${AE:-$HOME/Æ}"
IFS=: read -r -a _gemini_path_parts <<< "${PATH:-}"
for _gemini_dir in "${_gemini_path_parts[@]}"; do
  [[ -n "$_gemini_dir" && "$_gemini_dir" != "$AE/bin" ]] || continue
  if [[ -x "$_gemini_dir/gemini" && ! -d "$_gemini_dir/gemini" ]]; then
    exec "$_gemini_dir/gemini" "$@"
  fi
done
printf '[AZAZEL] Gemini CLI not found. Install your preferred Gemini CLI; no package was installed.\n' >&2
exit 127
GEMINI_WRAPPER
  chmod 700 "$AE/bin/gemini"
fi

write_managed "$AE/bin/nx" 'AZAZEL_PENGUIN_MANAGED'
cat > "$AE/bin/nx" <<'NX_WRAPPER'
#!/usr/bin/env bash
# AZAZEL_PENGUIN_MANAGED
[ -r "$HOME/.config/azazel/environment" ] && . "$HOME/.config/azazel/environment"
AE="${AE:-$HOME/Æ}"
NEXUS_REPO="${NEXUS_REPO:-$AE/NEXUS}"
exec node "$NEXUS_REPO/tools/nx.mjs" "$@"
NX_WRAPPER
chmod 700 "$AE/bin/nx"

write_managed "$AE/bin/ae" 'AZAZEL_PENGUIN_MANAGED'
cat > "$AE/bin/ae" <<'AE_WRAPPER'
#!/usr/bin/env bash
# AZAZEL_PENGUIN_MANAGED
[ -r "$HOME/.config/azazel/environment" ] && . "$HOME/.config/azazel/environment"
AE="${AE:-$HOME/Æ}"
if [[ $# -eq 0 ]]; then set -- doctor; fi
exec "$AE/bin/nx" "$@"
AE_WRAPPER
chmod 700 "$AE/bin/ae"

write_managed "$AE/bin/gaia" 'AZAZEL_PENGUIN_MANAGED'
cat > "$AE/bin/gaia" <<'GAIA_WRAPPER'
#!/usr/bin/env bash
# AZAZEL_PENGUIN_MANAGED
[ -r "$HOME/.config/azazel/environment" ] && . "$HOME/.config/azazel/environment"
AE="${AE:-$HOME/Æ}"
exec "$AE/bin/nx" "$@"
GAIA_WRAPPER
chmod 700 "$AE/bin/gaia"

write_managed "$AE/bin/gaia-status" 'AZAZEL_PENGUIN_MANAGED'
cat > "$AE/bin/gaia-status" <<'STATUS_WRAPPER'
#!/usr/bin/env bash
# AZAZEL_PENGUIN_MANAGED
[ -r "$HOME/.config/azazel/environment" ] && . "$HOME/.config/azazel/environment"
AE="${AE:-$HOME/Æ}"
exec "$AE/bin/nx" doctor
STATUS_WRAPPER
chmod 700 "$AE/bin/gaia-status"

write_managed "$AE/bin/nexus" 'AZAZEL_PENGUIN_MANAGED'
cat > "$AE/bin/nexus" <<'NEXUS_WRAPPER'
#!/usr/bin/env bash
# AZAZEL_PENGUIN_MANAGED
[ -r "$HOME/.config/azazel/environment" ] && . "$HOME/.config/azazel/environment"
AE="${AE:-$HOME/Æ}"
exec "$AE/bin/nx" "$@"
NEXUS_WRAPPER
chmod 700 "$AE/bin/nexus"

write_managed "$AE/bin/nexusctl" 'AZAZEL_PENGUIN_MANAGED'
cat > "$AE/bin/nexusctl" <<'NEXUSCTL_WRAPPER'
#!/usr/bin/env bash
# AZAZEL_PENGUIN_MANAGED
[ -r "$HOME/.config/azazel/environment" ] && . "$HOME/.config/azazel/environment"
AE="${AE:-$HOME/Æ}"
exec "$AE/bin/nx" "$@"
NEXUSCTL_WRAPPER
chmod 700 "$AE/bin/nexusctl"

write_managed "$AE/bin/azazel" 'AZAZEL_PENGUIN_MANAGED'
cat > "$AE/bin/azazel" <<'AZAZEL_WRAPPER'
#!/usr/bin/env bash
# AZAZEL_PENGUIN_MANAGED
exec bash --rcfile "$HOME/.config/azazel/profile.bash" -i
AZAZEL_WRAPPER
chmod 700 "$AE/bin/azazel"

write_managed "$AE/bin/azazel-backup" 'AZAZEL_PENGUIN_MANAGED'
cat > "$AE/bin/azazel-backup" <<'BACKUP_WRAPPER'
#!/usr/bin/env bash
# AZAZEL_PENGUIN_MANAGED
[ -r "$HOME/.config/azazel/environment" ] && . "$HOME/.config/azazel/environment"
AE="${AE:-$HOME/Æ}"
NEXUS_REPO="${NEXUS_REPO:-$AE/NEXUS}"
exec bash "$NEXUS_REPO/bootstrap/penguin/azazel-backup.sh" "$@"
BACKUP_WRAPPER
chmod 700 "$AE/bin/azazel-backup"

# Stable user-local hooks live outside the checkout, so pulls cannot delete them.
HOOK_DIR="$AE/system/git-hooks"
mkdir -p "$HOOK_DIR"
write_managed "$HOOK_DIR/post-merge" 'AZAZEL_PENGUIN_POST_MERGE'
cat > "$HOOK_DIR/post-merge" <<'POST_MERGE'
#!/usr/bin/env bash
# AZAZEL_PENGUIN_POST_MERGE
set -Eeuo pipefail
[[ "${NEXUS_SKIP_POST_MERGE:-0}" == "1" ]] && exit 0
ROOT="$(git rev-parse --show-toplevel)"
exec bash "$ROOT/bootstrap/penguin/post-pull.sh" --from-post-merge
POST_MERGE
chmod 700 "$HOOK_DIR/post-merge"

write_managed "$HOOK_DIR/post-checkout" 'AZAZEL_PENGUIN_POST_CHECKOUT'
cat > "$HOOK_DIR/post-checkout" <<'POST_CHECKOUT'
#!/usr/bin/env bash
# AZAZEL_PENGUIN_POST_CHECKOUT
set -Eeuo pipefail
[[ "${3:-0}" == "1" ]] || exit 0
ROOT="$(git rev-parse --show-toplevel)"
exec bash "$ROOT/bootstrap/penguin/post-pull.sh" --from-post-checkout
POST_CHECKOUT
chmod 700 "$HOOK_DIR/post-checkout"

CURRENT_HOOKS="$(git -C "$ROOT" config --local --get core.hooksPath 2>/dev/null || true)"
if [[ -z "$CURRENT_HOOKS" || "$CURRENT_HOOKS" == "$HOOK_DIR" ]]; then
  git -C "$ROOT" config --local core.hooksPath "$HOOK_DIR"
  log "Configured local Git post-merge/post-checkout hooks at $HOOK_DIR."
else
  log "WARN: existing core.hooksPath retained ($CURRENT_HOOKS); manual hook integration is required."
fi

for script in "$PROFILE_SOURCE" "$ROOT/bootstrap/penguin/GAIA-PENGUIN.sh" "$ROOT/bootstrap/penguin/post-pull.sh" "$ROOT/bootstrap/penguin/azazel-backup.sh" "$AE/config/env.sh" "$AE/bin/gemini"; do
  bash -n "$script"
done
if command -v python3 >/dev/null 2>&1; then
  python3 - "$ROOT" <<'PY'
import json, pathlib, sys
root=pathlib.Path(sys.argv[1])
for rel in ('package.json','ecosystem/PROJECT_REGISTRY.json','ecosystem/WORKFLOW_REGISTRY.json'):
    json.loads((root/rel).read_text(encoding='utf-8'))
PY
elif command -v node >/dev/null 2>&1; then
  node -e 'const fs=require("node:fs"); for (const f of process.argv.slice(1)) JSON.parse(fs.readFileSync(f,"utf8"));' \
    "$ROOT/package.json" "$ROOT/ecosystem/PROJECT_REGISTRY.json" "$ROOT/ecosystem/WORKFLOW_REGISTRY.json"
else
  log "WARN: no Python/Node JSON parser; registry parse check skipped."
fi

HEAD="$(git -C "$ROOT" rev-parse --short HEAD 2>/dev/null || printf 'unknown')"
BRANCH="$(git -C "$ROOT" branch --show-current 2>/dev/null || printf 'unknown')"
PROFILE_HASH="$(sha256sum "$PROFILE_SOURCE" | awk '{print $1}')"
printf '{"schema_version":"1.0.0","event":"penguin.profile.reconciled","timestamp":"%s","branch":"%s","commit":"%s","profile_sha256":"%s"}\n' \
  "$(date -Is)" "$BRANCH" "$HEAD" "$PROFILE_HASH" >> "$AE/ledger.appendonly"
log "Profile, wrappers, directories, and pull hooks reconciled."
log "Commit=$HEAD Branch=$BRANCH ProfileSHA256=$PROFILE_HASH"
log "No packages installed and no background services started."
log "SESSION ALIVE — log=$LOG"
