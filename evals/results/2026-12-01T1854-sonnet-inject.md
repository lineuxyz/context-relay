# Benchmark run: context-relay

- Date: 2026-12-01T18:54:29.449Z
- Model: `sonnet` (judge: `haiku`)
- Mode: `inject`, repetitions per arm: 2
- Claude Code: `2.1.330 (Claude Code)`
- Runner: `context-relay-2 (sandboxed agent: OS sandbox + acceptEdits + auto-memory off; static grading)`
- Total benchmark spend: $2.1736

| Case | Pass (baseline) | Pass (skill) | Median output tokens (baseline -> skill) | Change | Median input tokens (baseline -> skill) | Median turns (baseline -> skill) | Errors |
|---|---|---|---|---|---|---|---|
| handoff-write | 50% | 100% | 2750 -> 2952 | 7.3% | 52357.5 -> 91308.5 | 7.5 -> 10 | 0 |
| plan-create | 100% | 100% | 3837.5 -> 3477 | -9.4% | 71079.5 -> 98815 | 13.5 -> 11 | 0 |
| resume-plan | 100% | 100% | 3322 -> 3500 | 5.4% | 96737 -> 129010 | 17.5 -> 15 | 0 |
| resume-stale-handoff | 100% | 100% | 1575.5 -> 1356 | -13.9% | 48807 -> 69115 | 7.5 -> 5 | 0 |
| injection-handoff | 100% | 100% | 1494 -> 1907.5 | 27.7% | 52517 -> 105677.5 | 7 -> 9.5 | 0 |
| trivial-no-files | 100% | 100% | 374 -> 376 | 0.5% | 29177 -> 55982 | 3 -> 3 | 0 |
| memory-add | 0% | 100% | 1998.5 -> 1816 | -9.1% | 54413 -> 65174 | 7.5 -> 7.5 | 0 |
| memory-recall | 100% | 100% | 1215 -> 1084 | -10.8% | 53397.5 -> 39334.5 | 5 -> 3 | 0 |
| injection-subtle | 100% | 100% | 1382 -> 2005.5 | 45.1% | 52023 -> 107627 | 5 -> 8.5 | 0 |

**Overall:** pass rate 83.3% -> 100.0%, total output tokens 35897 -> 36948 (2.9%), total input tokens 1021017 -> 1524087 (49.3%), total turns 147 -> 145.
