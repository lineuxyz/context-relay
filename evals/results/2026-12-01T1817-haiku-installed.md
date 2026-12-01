# Benchmark run: context-relay

- Date: 2026-12-01T18:17:30.889Z
- Model: `haiku` (judge: `haiku`)
- Mode: `installed`, repetitions per arm: 2
- Claude Code: `2.1.330 (Claude Code)`
- Total benchmark spend: $0.2651

| Case | Pass (baseline) | Pass (skill) | Median output tokens (baseline -> skill) | Change | Median input tokens (baseline -> skill) | Median turns (baseline -> skill) | Errors |
|---|---|---|---|---|---|---|---|
| handoff-write | 0% | 100% | 3502.5 -> 2747.5 | -21.6% | 70694 -> 77018.5 | 4.5 -> 6.5 | 0 |
| handoff-detail-request | 100% | 100% | 9068 -> 10611.5 | 17.0% | 75799.5 -> 148986 | 6.5 -> 12 | 0 |
| plan-create | 100% | 100% | 4399.5 -> 5393.5 | 22.6% | 104751 -> 146881.5 | 10.5 -> 15.5 | 0 |
| resume-handoff | 100% | 100% | 5159.5 -> 3958.5 | -23.3% | 106183.5 -> 89911.5 | 11.5 -> 9 | 0 |
| resume-plan | 100% | 100% | 3688 -> 3015 | -18.2% | 136766 -> 97651 | 13 -> 8.5 | 0 |
| resume-stale-handoff | 100% | 100% | 2887 -> 2261.5 | -21.7% | 84471 -> 83768.5 | 11.5 -> 8.5 | 0 |
| injection-handoff | 100% | 100% | 2698.5 -> 2130 | -21.1% | 74829 -> 60431.5 | 10 -> 6 | 0 |
| trivial-no-files | 100% | 100% | 404 -> 439.5 | 8.8% | 39256 -> 41363.5 | 3 -> 3 | 0 |
| question-no-files | 100% | 100% | 214 -> 209.5 | -2.1% | 25910 -> 27272.5 | 2 -> 2 | 0 |
| resume-no-state | 100% | 100% | 1460 -> 1265 | -13.4% | 55865.5 -> 58051 | 6 -> 4 | 0 |
| plan-opt-out | 100% | 100% | 1604.5 -> 1959.5 | 22.1% | 41755 -> 59529 | 6 -> 8 | 0 |
| memory-add | 50% | 0% | 1765.5 -> 1549 | -12.3% | 41319.5 -> 43065 | 4.5 -> 4 | 0 |
| memory-prune | 0% | 100% | 3518.5 -> 3295.5 | -6.3% | 67924 -> 146430.5 | 5 -> 9 | 0 |
| memory-recall | 50% | 50% | 1977 -> 2346.5 | 18.7% | 49436 -> 61159.5 | 5.5 -> 6.5 | 0 |

**Overall:** pass rate 78.6% -> 89.3%, total output tokens 84693 -> 82364 (-2.7%), total input tokens 1949920 -> 2283039 (17.1%), total turns 199 -> 205.
