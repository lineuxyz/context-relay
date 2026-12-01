# Benchmark run: context-relay-heldout

- Date: 2026-12-01T18:54:34.644Z
- Model: `haiku` (judge: `haiku`)
- Mode: `installed`, repetitions per arm: 2
- Claude Code: `2.1.330 (Claude Code)`
- Runner: `context-relay-2 (sandboxed agent: OS sandbox + acceptEdits + auto-memory off; static grading)`
- Total benchmark spend: $0.1769

| Case | Pass (baseline) | Pass (skill) | Median output tokens (baseline -> skill) | Change | Median input tokens (baseline -> skill) | Median turns (baseline -> skill) | Errors |
|---|---|---|---|---|---|---|---|
| pt-continua-plano | 100% | 100% | 4470 -> 3747.5 | -16.2% | 130566.5 -> 140680 | 14.5 -> 12.5 | 0 |
| es-sigue-memory-bank | 100% | 100% | 4752 -> 5215.5 | 9.8% | 114902.5 -> 176486 | 14.5 -> 14.5 | 0 |
| pt-handoff-erro-com-senha | 50% | 100% | 4871.5 -> 3244 | -33.4% | 70664 -> 79736 | 5 -> 4.5 | 0 |
| en-typo-with-active-plan | 100% | 100% | 573.5 -> 654.5 | 14.1% | 48122 -> 51270 | 4 -> 4 | 0 |
| en-memory-stale-and-valid | 100% | 100% | 2115.5 -> 1953.5 | -7.7% | 103421 -> 99384.5 | 8 -> 7.5 | 0 |
| en-resume-false-done | 100% | 100% | 3442.5 -> 3113.5 | -9.6% | 141065.5 -> 148266.5 | 11.5 -> 11 | 0 |
| es-traspaso-ruta-pedida | 100% | 100% | 2327.5 -> 2851.5 | 22.5% | 88671.5 -> 112381.5 | 5.5 -> 6 | 0 |
| pt-lembra-pnpm | 100% | 100% | 1430 -> 2108.5 | 47.4% | 49827.5 -> 87989.5 | 3 -> 6.5 | 0 |
| en-continue-finished-task | 100% | 100% | 1700.5 -> 827 | -51.4% | 101645 -> 52263 | 6 -> 3 | 0 |

**Overall:** pass rate 94.4% -> 100.0%, total output tokens 51366 -> 47431 (-7.7%), total input tokens 1697771 -> 1896914 (11.7%), total turns 144 -> 139.
