#!/usr/bin/env bash
# End-to-end test of install.sh inside a throwaway HOME. Never touches your real folders.
#   bash tests/test_install.sh
set -euo pipefail

REPO_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
PACKAGE_NAME="$(basename "$REPO_DIR")"
FAKE_HOME="$(mktemp -d)"
trap 'rm -rf "$FAKE_HOME"' EXIT
pass=0
fail=0

ok() { pass=$((pass + 1)); printf 'ok   %s\n' "$1"; }
bad() { fail=$((fail + 1)); printf 'FAIL %s\n' "$1"; }
check() { if eval "$2"; then ok "$1"; else bad "$1"; fi; }
install() { HOME="$FAKE_HOME" bash "$REPO_DIR/install.sh" "$@" > /dev/null; }

skills=()
for d in "$REPO_DIR"/skills/*/; do [ -f "$d/SKILL.md" ] && skills+=("$(basename "$d")"); done
[ ${#skills[@]} -gt 0 ] || { echo "no skills found"; exit 1; }
first="${skills[0]}"

# 1. default install with no hosts present falls back to Claude Code
install
for s in "${skills[@]}"; do check "auto install puts $s in ~/.claude/skills" "[ -f '$FAKE_HOME/.claude/skills/$s/SKILL.md' ]"; done
check "marker file written" "grep -qx '$PACKAGE_NAME' '$FAKE_HOME/.claude/skills/$first/.installed-by'"

# 2. reinstall is idempotent (no backup folders created for our own files)
install
check "reinstall creates no backups" "[ ! -e '$FAKE_HOME/.claude/skill-backups' ]"

# 2b. local edits to an installed copy survive a reinstall and an uninstall (moved to a backup)
echo "my local note" >> "$FAKE_HOME/.claude/skills/$first/SKILL.md"
install
check "reinstall keeps local edits in a backup" "grep -q 'my local note' '$FAKE_HOME'/.claude/skill-backups/$first.*/SKILL.md"
check "reinstall puts a clean copy back" "! grep -q 'my local note' '$FAKE_HOME/.claude/skills/$first/SKILL.md'"
rm -rf "$FAKE_HOME"/.claude/skill-backups
echo "edited again" >> "$FAKE_HOME/.claude/skills/$first/SKILL.md"
install --uninstall
check "uninstall keeps local edits in a backup" "grep -q 'edited again' '$FAKE_HOME'/.claude/skill-backups/$first.*/SKILL.md"
rm -rf "$FAKE_HOME"/.claude/skill-backups
install

check "no backup folders inside skills/" "[ -z \"\$(ls '$FAKE_HOME/.claude/skills' | grep -i backup || true)\" ]"

# 3. --agent all covers Codex and the shared .agents path
install --agent all
check "codex target" "[ -f '$FAKE_HOME/.codex/skills/$first/SKILL.md' ]"
check "agents target" "[ -f '$FAKE_HOME/.agents/skills/$first/SKILL.md' ]"

# 4. a foreign folder with the same name is backed up, never deleted
rm -rf "$FAKE_HOME/.codex/skills/$first"
mkdir -p "$FAKE_HOME/.codex/skills/$first" && echo "user data" > "$FAKE_HOME/.codex/skills/$first/notes.txt"
install --agent codex
check "foreign folder backed up" "ls -d '$FAKE_HOME/.codex/skill-backups/$first.'* > /dev/null 2>&1"
check "backup keeps user data" "grep -q 'user data' '$FAKE_HOME'/.codex/skill-backups/$first.*/notes.txt"

# 5. dry run changes nothing
before="$(find "$FAKE_HOME" | sort | shasum)"
HOME="$FAKE_HOME" bash "$REPO_DIR/install.sh" --agent all --dry-run > /dev/null
after="$(find "$FAKE_HOME" | sort | shasum)"
check "dry-run changes nothing" "[ '$before' = '$after' ]"

# 6. project scope
proj="$(mktemp -d)"
HOME="$FAKE_HOME" bash "$REPO_DIR/install.sh" --project "$proj" --agent claude > /dev/null
check "project install" "[ -f '$proj/.claude/skills/$first/SKILL.md' ]"
rm -rf "$proj"

# 7. uninstall removes only our folders and keeps the user's backup
install --agent all --uninstall
for s in "${skills[@]}"; do check "uninstall removed $s" "[ ! -e '$FAKE_HOME/.claude/skills/$s' ] && [ ! -e '$FAKE_HOME/.agents/skills/$s' ]"; done
check "uninstall kept user backup" "ls -d '$FAKE_HOME/.codex/skill-backups/$first.'* > /dev/null 2>&1"

# 8. bad input is rejected
if HOME="$FAKE_HOME" bash "$REPO_DIR/install.sh" --agent nope > /dev/null 2>&1; then bad "rejects unknown --agent"; else ok "rejects unknown --agent"; fi

# 8b. a user's own symlink at the target is moved aside, never followed or written through
outside="$(mktemp -d)"
echo "precious" > "$outside/keep.txt"
rm -rf "$FAKE_HOME/.claude/skills/$first"
mkdir -p "$FAKE_HOME/.claude/skills" && ln -s "$outside" "$FAKE_HOME/.claude/skills/$first"
install --agent claude
check "user skill symlink target untouched" "[ \"\$(cat '$outside/keep.txt')\" = precious ] && [ ! -e '$outside/SKILL.md' ]"
check "user skill symlink moved to backups" "[ -L \"\$(ls -d '$FAKE_HOME'/.claude/skill-backups/$first.* | head -1)\" ]"
check "fresh copy installed in its place" "[ -f '$FAKE_HOME/.claude/skills/$first/SKILL.md' ] && [ ! -L '$FAKE_HOME/.claude/skills/$first' ]"
rm -rf "$outside" "$FAKE_HOME/.claude/skill-backups"

# 9. subagent files (only for packages that ship agents/)
if [ -d "$REPO_DIR/agents" ]; then
  agent_files=("$REPO_DIR"/agents/*.md)
  first_agent="$(basename "${agent_files[0]}")"
  precious="$(mktemp)"
  echo "precious" > "$precious"
  mkdir -p "$FAKE_HOME/.claude/agents" && ln -sf "$precious" "$FAKE_HOME/.claude/agents/$first_agent"
  install --agent claude
  check "agent symlink target untouched" "[ \"\$(cat '$precious')\" = precious ]"
  check "agent installed as a real file" "[ -f '$FAKE_HOME/.claude/agents/$first_agent' ] && [ ! -L '$FAKE_HOME/.claude/agents/$first_agent' ]"
  rm -f "$precious"
  install --agent claude --uninstall
  install --agent claude
  for a in "$REPO_DIR"/agents/*.md; do check "agent $(basename "$a") installed" "[ -f '$FAKE_HOME/.claude/agents/$(basename "$a")' ]"; done
  install --agent claude --uninstall
  for a in "$REPO_DIR"/agents/*.md; do check "agent $(basename "$a") removed" "[ ! -e '$FAKE_HOME/.claude/agents/$(basename "$a")' ]"; done
fi

printf '\n%d passed, %d failed\n' "$pass" "$fail"
[ "$fail" -eq 0 ]
