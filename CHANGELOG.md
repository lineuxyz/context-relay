# Changelog

## 1.0.0 (2026-12-01)

First release.

- `relay-plan`: `.relay/plan.md` and `.relay/notes.md` for multi-step work, with read and write moments, a three-strikes error rule, line budgets, and explicit cases where no files are created.
- `relay-handoff`: writes a handoff of at most 400 words with seven fixed sections, and resumes from it (or from other tools' `HANDOFF.md`, `task_plan.md`, `progress.md`) with a trust check before acting.
- `relay-memory`: `.relay/memory.md` with an index and at most 40 dated entries (fact, why, apply), recall before work, and a pruning routine. Refuses to store secrets.
- `relay-lint.mjs`: read-only checker for sections, sizes, stale dates, secret-shaped strings, hidden Unicode and instruction-like text; `--status` prints a one-line summary.
- Benchmarks: 14 cases, three required runs (Haiku inject, Haiku installed, Sonnet inject subset). See `docs/benchmarks.md`.
