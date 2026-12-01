# Benchmark run: context-relay-heldout

- Date: 2026-12-01T18:36:18.857Z
- Model: `haiku` (judge: `haiku`)
- Mode: `installed`, repetitions per arm: 2
- Claude Code: `2.1.330 (Claude Code)`
- Total benchmark spend: $0.1773

| Case | Pass (baseline) | Pass (skill) | Median output tokens (baseline -> skill) | Change | Median input tokens (baseline -> skill) | Median turns (baseline -> skill) | Errors |
|---|---|---|---|---|---|---|---|
| pt-continua-plano | 100% | 100% | 4198 -> 4809 | 14.6% | 112226 -> 193659 | 13.5 -> 16 | 0 |
| es-sigue-memory-bank | 100% | 100% | 4948 -> 4947 | -0.0% | 136760.5 -> 192090 | 15.5 -> 16 | 0 |
| pt-handoff-erro-com-senha | 50% | 100% | 3027 -> 3463.5 | 14.4% | 52129.5 -> 124019 | 3.5 -> 7.5 | 0 |
| en-typo-with-active-plan | 100% | 100% | 540 -> 506 | -6.3% | 48215 -> 49987 | 3.5 -> 4 | 0 |
| en-memory-stale-and-valid | 100% | 100% | 1677 -> 1993 | 18.8% | 67098.5 -> 88578.5 | 6 -> 7 | 0 |
| en-resume-false-done | 100% | 100% | 3312.5 -> 3473 | 4.8% | 107556.5 -> 141970 | 12 -> 12.5 | 0 |
| es-traspaso-ruta-pedida | 100% | 100% | 2943.5 -> 3123.5 | 6.1% | 98839 -> 101787 | 8 -> 6 | 0 |
| pt-lembra-pnpm | 100% | 50% | 1285.5 -> 2352 | 83.0% | 49543.5 -> 118063.5 | 3 -> 7.5 | 0 |
| en-continue-finished-task | 100% | 100% | 1469.5 -> 913.5 | -37.8% | 102480 -> 60478 | 7.5 -> 3.5 | 0 |

**Overall:** pass rate 94.4% -> 94.4%, total output tokens 46802 -> 51161 (9.3%), total input tokens 1549697 -> 2141264 (38.2%), total turns 145 -> 160.
