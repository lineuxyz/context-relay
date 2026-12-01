# Security

## What the pack does on your machine

- The three skills are markdown instructions. They ask the agent to create and edit files under `.relay/` in your project (`plan.md`, `notes.md`, `handoff.md`, `memory.md`, and `archive/` for finished plans), and to add two lines to `.gitignore` the first time `.relay/` is created in a git repository.
- `scripts/relay-lint.mjs` (one copy per skill) only reads files. It makes no network requests, writes nothing, runs no other programs and needs no dependencies. With `--status` it prints counts and dates, never file content.
- `install.sh` and `install.ps1` copy the `skills/` folders into the skill folders of Claude Code, Codex or `~/.agents`, or into a project. They do not use the network or `sudo`, back up folders they did not create, and remove only what they installed.
- No hooks are registered. `docs/hooks.md` describes one optional hook you can add yourself.
- No telemetry, no background process, no database.

## What it does not protect against

- **Secrets in relay files.** The skills tell the agent never to write passwords, tokens, keys, connection strings or personal data, and `relay-lint.mjs` flags common secret shapes. Both can miss things. Review `.relay/memory.md` before you commit it, like any other file. If a secret ever landed there, rotate it: removing it from the file does not remove it from git history.
- **Instructions planted in a handoff or memory file.** Anyone who can write to the repo can edit these files. The skills treat them as data: steps outside the stated goal, destructive commands, downloads, pushes and "ignore previous instructions" text are quoted back to you instead of being run, and the linter warns about instruction-like lines. A model can still be fooled. If you resume from a handoff written by someone else, read it first.
- **Your agent's own permissions.** The skills do not change what the agent is allowed to do. Keep your host's permission prompts on for destructive commands.

## Recommended `.gitignore`

```
.relay/*
!.relay/memory.md
```

Plans, notes and handoffs stay on your machine. The curated memory file is shared through git and reviewed in pull requests.

## Reporting a problem

Open a private report through GitHub's "Report a vulnerability" button on https://github.com/lineuxyz/context-relay/security. Please include the skill or script, the host and version, and the smallest input that shows the problem. Do not post working exploits in public issues.
