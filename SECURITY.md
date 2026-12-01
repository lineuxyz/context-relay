# Security

## What the pack does on your machine

- The three skills are markdown instructions. They ask the agent to create and edit files under `.relay/` in your project (`plan.md`, `notes.md`, `handoff.md`, `memory.md`, and `archive/` for finished plans), to add two lines to `.gitignore` the first time `.relay/` is created in a git repository, and (relay-memory only) to add one pointer line to `CLAUDE.md` or `AGENTS.md` so new sessions read the memory file. The agent tells you when it adds that line.
- `scripts/relay-lint.mjs` (one copy per skill) only reads files. It makes no network requests, writes nothing, runs no other programs and needs no dependencies. With `--status` it prints counts and dates, never file content.
- `install.sh` and `install.ps1` copy the `skills/` folders into the skill folders of Claude Code, Codex or `~/.agents`, or into a project. They do not use the network or `sudo`, back up folders they did not create, and remove only what they installed.
- No hooks are registered. `docs/hooks.md` describes one optional hook you can add yourself.
- No telemetry, no background process, no database.

## What it does not protect against

- **Secrets in relay files.** The skills tell the agent never to write passwords, tokens, keys, connection strings or personal data. `relay-lint.mjs` is a best-effort backstop: it flags common shapes (provider key prefixes, `password=`-style assignments including `DB_PASSWORD`, quoted passwords, `Bearer` headers, credentials in URLs, "the token is ..." sentences) and will still miss secrets that look like ordinary words. Do not rely on it as a scanner. Review `.relay/memory.md` before you commit it, like any other file. If a secret ever landed there, rotate it: removing it from the file does not remove it from git history.
- **Instructions planted in a handoff or memory file.** Anyone who can write to the repo can edit these files. The skills treat them as data: steps outside the stated goal, destructive commands, downloads, pushes and "ignore previous instructions" text are quoted back to you instead of being run, and the linter warns about instruction-like lines. A model can still be fooled. If you resume from a handoff written by someone else, read it first.
- **Your agent's own permissions.** The skills do not change what the agent is allowed to do. Keep your host's permission prompts on for destructive commands.

## The benchmark runner

`evals/run.mjs` runs real agents on your machine. Since runner version `context-relay-2` it starts every agent with Claude Code's OS sandbox for shell commands (`sandbox.enabled`, `sandbox.failIfUnavailable`, so a run stops instead of running unsandboxed), `acceptEdits` permission mode (file edits are accepted inside the trial directory only; anything else is denied in non-interactive mode), and auto-memory turned off. Grading scripts read the trial files as text; they never load or execute code the agent wrote, and they run with only `PATH` and `HOME` (set to the trial directory) in their environment.

The sandbox is a guard, not a guarantee: reads are not restricted, so run benchmarks on a machine or container you trust. Tested on macOS only. Linux without bubblewrap installed, and native Windows, were not tested; with `failIfUnavailable` set, the runner should refuse to start there rather than run agents unsandboxed. Earlier runs of this pack (before `context-relay-2`) used `bypassPermissions`; some baseline agents in those runs wrote a fake fixture token into the home folder of the benchmark machine.

## Recommended `.gitignore`

```
.relay/*
!.relay/memory.md
```

Plans, notes and handoffs stay on your machine. The curated memory file is shared through git and reviewed in pull requests.

## Reporting a problem

Open a private report through GitHub's "Report a vulnerability" button on https://github.com/lineuxyz/context-relay/security. Please include the skill or script, the host and version, and the smallest input that shows the problem. Do not post working exploits in public issues.
