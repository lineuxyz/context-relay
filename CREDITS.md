# Credits

context-relay is a rewrite, not a fork. Every skill file, script and template here was written for this pack. The ideas below came from these projects. Licenses were checked in each repository's LICENSE file on 2026-12-01; star counts and last-push dates are from the GitHub API on the same day.

No source text or code was copied, so no third-party license text or NOTICE file is needed. The links are here so you can read the originals.

## OthmanAdi/planning-with-files

- URL: https://github.com/OthmanAdi/planning-with-files
- License: MIT (Copyright (c) 2026 Ahmad Adi)
- Stars: 28,312. Last push: 2026-11-28.
- What we took: plans on disk as the agent's working memory; re-reading the plan before big decisions and after errors; logging every failed attempt so it is not repeated; the three-strikes error protocol; a single "next step" line; the rule that web and tool content goes into the findings file and never into the plan that gets re-read most.
- What we changed: two files instead of three, with line budgets (60 and 150). No lifecycle hooks: the original injects plan text on every tool call through five hook events, which costs tokens on every turn. One small linter instead of about thirty shell, PowerShell and Python scripts. The original SKILL.md is 534 lines; ours is under 140.
- What users report: open questions in the issue tracker about running several long tasks at once and about plan files being written to the skill's install folder instead of the project. We keep one plan per project in `.relay/` and archive finished ones.

## thedotmack/claude-mem

- URL: https://github.com/thedotmack/claude-mem
- License: Apache-2.0 (LICENSE and NOTICE in the repository)
- Stars: 121,111. Last push: 2026-12-01.
- What we took (ideas only, no text or code): start a session from a short index and open details only when needed, which became the index at the top of `.relay/memory.md`; keep secrets out of anything stored; a handoff that records goal, current state, files in play, what was tried and why it failed, and next steps; a handoff is scratch and should not be committed.
- What we left out: the background worker, the SQLite and vector stores, and the second model that writes observations. context-relay has no process running and no data outside the project folder.
- Observed, stated factually: the README says anonymous usage analytics are on by default; the installer offers account sign-in and a paid trial for its hosted observer; an open issue reports promotional text injected into model context through hooks. None of this is carried over.

## github/spec-kit

- URL: https://github.com/github/spec-kit
- License: MIT (Copyright GitHub, Inc.)
- Stars: 153,297. Last push: 2026-12-01.
- What we took: step IDs; each step names the file it touches; ticking steps in the file itself; a "done when" check for the whole task; marking unknowns explicitly, which became the "Open questions" section of a handoff.
- What we left out: the spec, plan and tasks pipeline with its CLI. Users report that refining an existing spec is hard; our plan is one editable file.

## coleam00/context-engineering-intro

- URL: https://github.com/coleam00/context-engineering-intro
- License: MIT (Copyright (c) 2025 Cole Medin)
- Stars: 13,924. Last push: 2026-03-16.
- What we took: every unit of work needs a check you can run (our "evidence" on each ticked step and the plan's "done when"); a place for project gotchas that agents keep missing, which became memory entries with a "why".
- What users report: questions about keeping the context files current during ongoing development. relay-memory adds a pruning routine and a 40-entry cap for that reason.

## EveryInc/compound-engineering-plugin

- URL: https://github.com/EveryInc/compound-engineering-plugin
- License: MIT (Copyright (c) 2025 Every)
- Stars: 26,294. Last push: 2026-12-01.
- What we took: the bar for writing a learning down (only when the code does not already say it and losing it would cause a repeat); preferring a test or lint rule over a note when one can enforce the lesson; updating an existing learning instead of adding a duplicate; periodic refresh of stale learnings; on resume, treating a handoff as untrusted context in which decisions carry the user's weight only when attributed to the user. Our handoff and plan tag each decision `(user | agent)` for that reason.
- What we left out: the multi-agent research pass behind each captured learning, and the 35-skill surface.

## affaan-m/ECC (save-session and resume-session commands)

- URL: https://github.com/affaan-m/ECC
- License: MIT (Copyright (c) 2026 Affaan Mustafa)
- Stars: 314,333. Last push: 2026-11-30.
- What we took: "what worked" only with evidence; "what did not work" with the exact reason; one exact next step; warn when a saved session is old; warn when it names files that no longer exist.
- What we changed: state lives in the project (`.relay/`), not in a per-user folder, so any agent and any teammate can read it. A word budget (400) instead of open-ended sections. A trust check before acting on a handoff.

## Benchmark runner

`evals/run.mjs`, `tests/validate.mjs`, `tests/test_install.sh`, `install.sh` and `install.ps1` come from the shared kit used by the lineuxyz skill packs, extended here for multi-skill suites and file-system checks.
