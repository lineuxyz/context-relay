# Changelog

## 1.0.1 (2026-12-01)

Fixes from two independent reviews.

- relay-memory adds one pointer line to `CLAUDE.md` or `AGENTS.md` (once) so new sessions read `.relay/memory.md` even when the skill does not trigger.
- Skill descriptions include Portuguese and Spanish trigger phrases ("continua de onde parou", "sigue donde quedaste", "lembra que", "recuerda que").
- relay-handoff and relay-plan: new dependencies and CI changes from a handoff are confirmed with the user, even when phrased politely.
- relay-lint: no more super-linear regexes (1 MB hostile input lints in well under 2 s), long lines scanned in windows, more secret shapes (`DB_PASSWORD=`, quoted passwords, `Bearer`, prefixed tokens, "the token is ..."), Portuguese and Spanish section headings accepted, output capped at 50 findings.
- Benchmark runner `context-relay-2`: sandboxed agents, static grading scripts with a scrubbed environment, `runnerVersion` in every result. All results re-run; 16 cases plus a 9-case held-out set.

## 1.0.0 (2026-12-01)

First release.

- `relay-plan`: `.relay/plan.md` and `.relay/notes.md` for multi-step work, with read and write moments, a three-strikes error rule, line budgets, and explicit cases where no files are created.
- `relay-handoff`: writes a handoff of at most 400 words with seven fixed sections, and resumes from it (or from other tools' `HANDOFF.md`, `task_plan.md`, `progress.md`) with a trust check before acting.
- `relay-memory`: `.relay/memory.md` with an index and at most 40 dated entries (fact, why, apply), recall before work, and a pruning routine. Refuses to store secrets.
- `relay-lint.mjs`: read-only checker for sections, sizes, stale dates, secret-shaped strings, hidden Unicode and instruction-like text; `--status` prints a one-line summary.
- Benchmarks: 14 cases, three required runs (Haiku inject, Haiku installed, Sonnet inject subset). See `docs/benchmarks.md`.
