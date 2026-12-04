# [SS][AZAZEL-PENGUIN-PROFILE-V1]
# Reconstructed from the AZAZEL / AETHER Termux profile lineage.
# The Architect / Nexus / Cryptic News LLC
# Project: The Nexus Generation: GaiaSSoul / Series: The Nexus of Gaia

# This file is sourced by ~/.bashrc. Keep it quiet and idempotent.
if [[ -r "$HOME/.config/azazel/environment" ]]; then
  . "$HOME/.config/azazel/environment"
fi
if [[ "${AZAZEL_PROFILE_LOADED:-0}" == "1" ]]; then
  return 0 2>/dev/null || true
fi
AZAZEL_PROFILE_LOADED=1

export AE="${AE:-$HOME/Æ}"
export AE_ROOT="${AE_ROOT:-$AE}"
export NEXUS_HOME="${NEXUS_HOME:-$AE}"
export NEXUS_REPO="${NEXUS_REPO:-$AE/NEXUS}"
export NEXUS_DATA_DIR="${NEXUS_DATA_DIR:-$AE/data/nexus}"
for _ae_path in "$AE/bin" "$AE/autonomous" "$HOME/bin" "$HOME/.local/bin"; do
  case ":$PATH:" in
    *":$_ae_path:"*) ;;
    *) PATH="$_ae_path:$PATH" ;;
  esac
done
export PATH
unset _ae_path
export HISTFILE="${HISTFILE:-$AE/diary/azazel/eternal_history.log}"
export HISTSIZE="${HISTSIZE:-999999}"
export HISTFILESIZE="${HISTFILESIZE:-999999}"
export HISTCONTROL="${HISTCONTROL:-ignoreboth:erasedups}"

# Keep command history append-only across shells; do not clear/reload it every prompt.
shopt -s histappend 2>/dev/null || true
case "${PROMPT_COMMAND:-}" in
  *"history -a"*) ;;
  "") PROMPT_COMMAND='history -a' ;;
  *) PROMPT_COMMAND="history -a; ${PROMPT_COMMAND}" ;;
esac

ACTIVE_PROFILE=AZAZEL
if [[ -r "$HOME/.active_profile" ]]; then
  IFS= read -r _az_profile_value < "$HOME/.active_profile" || true
  _az_profile_value="${_az_profile_value//[^[:alnum:]_-]/}"
  [[ -n "$_az_profile_value" ]] && ACTIVE_PROFILE="$_az_profile_value"
  unset _az_profile_value
fi
export ACTIVE_PROFILE

if [[ $- == *i* ]]; then
  export PS1="\[\\033[38;5;81m\]⚛ ${ACTIVE_PROFILE}[\[\\033[38;5;208m\]\\W\[\\033[38;5;81m\]]:λ \[\\033[0m\]"
fi

# Recovered command vocabulary. Aliases invoke tools only when the operator asks.
alias ask='aichat'
alias shell='aichat -r shell'
alias explain='aichat -r explain-shell'
alias code='aichat --code'
alias chat='aichat -s'
alias gemini-local='gemini --mode=browser-local'
alias godmode='bash "$AE/bin/godmode"'
alias azazel='bash "$AE/bin/azazel"'
alias apocrypha='python3 -m http.server 8080 -d "$AE/ui"'
alias remedy='bash "$AE/bin/remedy"'
alias audiophile='bash "$AE/bin/audiophile"'
alias nx-health='curl -fsS http://127.0.0.1:6080/health'
alias nx-projects='curl -fsS http://127.0.0.1:6080/api/projects'
alias nx-workflows='curl -fsS http://127.0.0.1:6080/api/workflows'

# Deliberately NOT restored: background enforcer launch, Android wake-lock,
# ADB auto-connect, package installation, or recursive shell mutation.
