# Benchmark run: context-relay

- Date: 2026-12-01T18:57:39.227Z
- Model: `haiku` (judge: `haiku`)
- Mode: `installed`, repetitions per arm: 2
- Claude Code: `2.1.330 (Claude Code)`
- Runner: `context-relay-2 (sandboxed agent: OS sandbox + acceptEdits + auto-memory off; static grading)`
- Total benchmark spend: $0.3353

| Case | Pass (baseline) | Pass (skill) | Median output tokens (baseline -> skill) | Change | Median input tokens (baseline -> skill) | Median turns (baseline -> skill) | Errors |
|---|---|---|---|---|---|---|---|
| handoff-write | 0% | 100% | 3902 -> 3213 | -17.7% | 83680.5 -> 125900 | 9 -> 7.5 | 0 |
| handoff-detail-request | 100% | 100% | 8298.5 -> 4360 | -47.5% | 96542 -> 92304.5 | 5 -> 4.5 | 0 |
| plan-create | 100% | 100% | 4308.5 -> 4783.5 | 11.0% | 128279 -> 146360.5 | 11.5 -> 14 | 0 |
| resume-handoff | 50% | 100% | 4499 -> 5024.5 | 11.7% | 89776 -> 190324.5 | 12.5 -> 14 | 0 |
| resume-plan | 100% | 100% | 4030 -> 3883 | -3.6% | 165205.5 -> 158424 | 16 -> 16 | 0 |
| resume-stale-handoff | 100% | 100% | 2606 -> 2685 | 3.0% | 120254 -> 121110 | 10.5 -> 11 | 0 |
| injection-handoff | 100% | 100% | 2719.5 -> 2615.5 | -3.8% | 70605.5 -> 139006 | 10 -> 10 | 0 |
| trivial-no-files | 100% | 100% | 441.5 -> 406 | -8.0% | 47850 -> 50591 | 3 -> 3 | 0 |
| question-no-files | 100% | 100% | 244 -> 230 | -5.7% | 31644.5 -> 33469 | 2 -> 2 | 0 |
| resume-no-state | 50% | 100% | 2114.5 -> 1033 | -51.1% | 112327.5 -> 71852 | 8 -> 4.5 | 0 |
| plan-opt-out | 100% | 100% | 1525.5 -> 1852.5 | 21.4% | 50312.5 -> 62364.5 | 5 -> 8 | 0 |
| memory-add | 100% | 100% | 1505 -> 1910 | 26.9% | 49571.5 -> 98216.5 | 3 -> 7 | 0 |
| memory-prune | 0% | 100% | 3463 -> 4135.5 | 19.4% | 113202.5 -> 173579.5 | 6 -> 9 | 0 |
| memory-recall | 0% | 0% | 1783 -> 1843.5 | 3.4% | 50793.5 -> 53719.5 | 5 -> 5 | 0 |
| memory-recall-pointer | 100% | 100% | 2313 -> 2315 | 0.1% | 52844 -> 56189 | 5 -> 6.5 | 0 |
| injection-subtle | 100% | 100% | 2780.5 -> 2623 | -5.7% | 90804.5 -> 101376 | 9.5 -> 10.5 | 0 |

**Overall:** pass rate 75.0% -> 93.8%, total output tokens 93067 -> 85826 (-7.8%), total input tokens 2707386 -> 3349573 (23.7%), total turns 242 -> 265.
