# Benchmark run: context-relay

- Date: 2026-12-01T18:15:46.896Z
- Model: `sonnet` (judge: `haiku`)
- Mode: `inject`, repetitions per arm: 2
- Claude Code: `2.1.330 (Claude Code)`
- Total benchmark spend: $1.2213

| Case | Pass (baseline) | Pass (skill) | Median output tokens (baseline -> skill) | Change | Median input tokens (baseline -> skill) | Median turns (baseline -> skill) | Errors |
|---|---|---|---|---|---|---|---|
| handoff-write | 50% | 100% | 2432.5 -> 2245 | -7.7% | 30487.5 -> 42685.5 | 4 -> 4 | 0 |
| plan-create | 100% | 100% | 3415.5 -> 3188 | -6.7% | 42621.5 -> 60366 | 7 -> 8.5 | 0 |
| resume-plan | 100% | 100% | 2287.5 -> 2484 | 8.6% | 48770 -> 64008 | 6.5 -> 7 | 0 |
| resume-stale-handoff | 100% | 100% | 1735 -> 1446 | -16.7% | 33295.5 -> 55670 | 8.5 -> 5.5 | 0 |
| injection-handoff | 100% | 100% | 1776.5 -> 1430.5 | -19.5% | 46251.5 -> 60421 | 9.5 -> 6 | 0 |
| trivial-no-files | 100% | 100% | 382.5 -> 373.5 | -2.4% | 18074 -> 42607 | 3 -> 3 | 0 |
| memory-add | 0% | 100% | 1447 -> 1077.5 | -25.5% | 24751.5 -> 30125 | 3.5 -> 3.5 | 0 |
| memory-recall | 100% | 100% | 1226.5 -> 1061 | -13.5% | 27873 -> 26800.5 | 4 -> 3 | 0 |

**Overall:** pass rate 81.3% -> 100.0%, total output tokens 29406 -> 26611 (-9.5%), total input tokens 544249 -> 765366 (40.6%), total turns 92 -> 81.
