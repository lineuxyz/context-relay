#!/usr/bin/env bash
# Installs the skills in ./skills (and Claude Code subagents in ./agents, if present)
# into the folders that Claude Code, OpenAI Codex and other Agent Skills hosts read.
#
#   ./install.sh                     auto-detect hosts on this machine (user scope)
#   ./install.sh --agent claude      only Claude Code      (~/.claude/skills)
#   ./install.sh --agent codex       only OpenAI Codex     (~/.codex/skills)
#   ./install.sh --agent agents      shared standard path  (~/.agents/skills)
#   ./install.sh --agent all         all three
#   ./install.sh --project .         install into a project instead of your home folder
#   ./install.sh --link              symlink instead of copy (handy while editing)
#   ./install.sh --uninstall         remove only what this package installed
#   ./install.sh --dry-run           print what would happen, change nothing
#
# No network access, no sudo, nothing outside the target folders is touched.

set -euo pipefail

REPO_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PACKAGE_NAME="$(basename "$REPO_DIR")"
MARKER_FILE=".installed-by"

AGENT="auto"
PROJECT_DIR=""
MODE="copy"
ACTION="install"
DRY_RUN=0

usage() { sed -n '2,15p' "$0" | sed 's/^# \{0,1\}//'; }
log() { printf '%s\n' "$*"; }
fail() { printf 'error: %s\n' "$*" >&2; exit 1; }
run() { if [ "$DRY_RUN" -eq 1 ]; then log "  [dry-run] $*"; else "$@"; fi; }

while [ $# -gt 0 ]; do
  case "$1" in
    --agent) [ $# -ge 2 ] || fail "--agent needs a value"; AGENT="$2"; shift 2 ;;
    --project) [ $# -ge 2 ] || fail "--project needs a directory"; PROJECT_DIR="$2"; shift 2 ;;
    --link) MODE="link"; shift ;;
    --uninstall) ACTION="uninstall"; shift ;;
    --dry-run) DRY_RUN=1; shift ;;
    -h|--help) usage; exit 0 ;;
    *) fail "unknown option: $1 (see --help)" ;;
  esac
done

case "$AGENT" in auto|claude|codex|agents|all) ;; *) fail "--agent must be auto, claude, codex, agents or all" ;; esac
[ -d "$REPO_DIR/skills" ] || fail "no skills/ folder next to install.sh"

if [ -n "$PROJECT_DIR" ]; then
  [ -d "$PROJECT_DIR" ] || fail "project directory not found: $PROJECT_DIR"
  BASE="$(cd "$PROJECT_DIR" && pwd)"
  CLAUDE_ROOT="$BASE/.claude"; CODEX_ROOT="$BASE/.codex"; AGENTS_ROOT="$BASE/.agents"
else
  [ -n "${HOME:-}" ] || fail "HOME is not set"
  CLAUDE_ROOT="$HOME/.claude"; CODEX_ROOT="$HOME/.codex"; AGENTS_ROOT="$HOME/.agents"
fi

# Each target is "label|skills-dir|agents-dir" (agents-dir is empty when the host has no subagent format).
targets=()
add_claude() { targets+=("Claude Code|$CLAUDE_ROOT/skills|$CLAUDE_ROOT/agents"); }
add_codex() { targets+=("OpenAI Codex|$CODEX_ROOT/skills|"); }
add_agents() { targets+=("Agent Skills (.agents)|$AGENTS_ROOT/skills|"); }

case "$AGENT" in
  claude) add_claude ;;
  codex) add_codex ;;
  agents) add_agents ;;
  all) add_claude; add_codex; add_agents ;;
  auto)
    if [ -d "$CLAUDE_ROOT" ]; then add_claude; fi
    if [ -d "$CODEX_ROOT" ]; then add_codex; fi
    if [ -d "$AGENTS_ROOT" ]; then add_agents; fi
    if [ ${#targets[@]} -eq 0 ]; then add_claude; fi
    ;;
esac

valid_name() { [[ "$1" =~ ^[a-z0-9][a-z0-9-]{0,63}$ ]]; }
timestamp() { date +%Y%m%d%H%M%S; }

# Backups go to a sibling folder (e.g. ~/.claude/skill-backups/), never inside skills/ or agents/,
# so the host does not load an old copy as a duplicate skill or agent.
backup_path() {
  local dest="$1"
  local parent kind
  parent="$(dirname "$dest")"
  kind="$(basename "$parent")"
  printf '%s/%s-backups/%s.%s' "$(dirname "$parent")" "${kind%s}" "$(basename "$dest")" "$(timestamp)"
}

move_to_backup() {
  local dest="$1" reason="$2"
  local backup
  backup="$(backup_path "$dest")"
  log "  $dest $reason, moving it to $backup"
  run mkdir -p "$(dirname "$backup")"
  run mv "$dest" "$backup"
}

install_skill() {
  local src="$1" dest_dir="$2" name="$3"
  local dest="$dest_dir/$name"
  run mkdir -p "$dest_dir"
  if [ -e "$dest" ] || [ -L "$dest" ]; then
    if [ -L "$dest" ]; then
      case "$(readlink "$dest")" in
        "$REPO_DIR"/*) run rm -f "$dest" ;;                    # our own --link install
        *) move_to_backup "$dest" "is a symlink you created" ;;  # never follow or drop a user's link
      esac
    elif [ -f "$dest/$MARKER_FILE" ] && diff -rq -x "$MARKER_FILE" "$src" "$dest" > /dev/null 2>&1; then
      run rm -rf "$dest"
    elif [ -f "$dest/$MARKER_FILE" ]; then
      # Our copy, but the user edited it since: keep their edits.
      move_to_backup "$dest" "has local edits"
    else
      move_to_backup "$dest" "was not installed by $PACKAGE_NAME"
    fi
  fi
  if [ "$MODE" = "link" ]; then
    run ln -s "$src" "$dest"
  else
    run cp -R "$src" "$dest"
    if [ "$DRY_RUN" -eq 0 ]; then printf '%s\n' "$PACKAGE_NAME" > "$dest/$MARKER_FILE"; fi
  fi
  log "  + $dest"
}

install_agent_file() {
  local src="$1" dest_dir="$2"
  local dest
  dest="$dest_dir/$(basename "$src")"
  run mkdir -p "$dest_dir"
  if [ -L "$dest" ]; then
    # Never write through a symlink (dotfile managers): move the link aside unless it is our own.
    case "$(readlink "$dest")" in
      "$REPO_DIR"/*) run rm -f "$dest" ;;
      *) move_to_backup "$dest" "is a symlink you created" ;;
    esac
  elif [ -e "$dest" ] && ! cmp -s "$src" "$dest"; then
    move_to_backup "$dest" "differs from this package's copy"
  fi
  if [ "$MODE" = "link" ]; then run ln -sf "$src" "$dest"; else run cp "$src" "$dest"; fi
  log "  + $dest"
}

# Removes an entry only when it provably belongs to this package.
uninstall_entry() {
  local dest="$1"
  if [ -L "$dest" ]; then
    case "$(readlink "$dest")" in "$REPO_DIR"/*) run rm -f "$dest"; log "  - $dest" ;; esac
  elif [ -d "$dest" ] && [ -f "$dest/$MARKER_FILE" ] && [ "$(cat "$dest/$MARKER_FILE")" = "$PACKAGE_NAME" ]; then
    local src
    src="$REPO_DIR/skills/$(basename "$dest")"
    if [ -d "$src" ] && ! diff -rq -x "$MARKER_FILE" "$src" "$dest" > /dev/null 2>&1; then
      move_to_backup "$dest" "has local edits"
    else
      run rm -rf "$dest"; log "  - $dest"
    fi
  elif [ -f "$dest" ] && grep -q "installed-by: $PACKAGE_NAME" "$dest" 2>/dev/null; then
    run rm -f "$dest"; log "  - $dest"
  fi
}

count=0
for target in "${targets[@]}"; do
  IFS='|' read -r label skills_dir agents_dir <<< "$target"
  log "$label"
  for skill in "$REPO_DIR"/skills/*/; do
    [ -f "$skill/SKILL.md" ] || continue
    name="$(basename "$skill")"
    valid_name "$name" || fail "invalid skill folder name: $name"
    if [ "$ACTION" = "install" ]; then install_skill "${skill%/}" "$skills_dir" "$name"; else uninstall_entry "$skills_dir/$name"; fi
    count=$((count + 1))
  done
  if [ -n "$agents_dir" ] && [ -d "$REPO_DIR/agents" ]; then
    for agent_file in "$REPO_DIR"/agents/*.md; do
      [ -f "$agent_file" ] || continue
      if [ "$ACTION" = "install" ]; then install_agent_file "$agent_file" "$agents_dir"; else uninstall_entry "$agents_dir/$(basename "$agent_file")"; fi
    done
  fi
done

[ "$count" -gt 0 ] || fail "no skills found in $REPO_DIR/skills"
log ""
if [ "$ACTION" = "install" ]; then
  log "Done. Start a new session in your agent so it picks up the skills."
else
  log "Removed. Anything not installed by $PACKAGE_NAME was left alone."
fi
