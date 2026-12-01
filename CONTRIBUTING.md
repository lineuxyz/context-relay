# Contributing

Small, focused pull requests are easiest to review. If you plan a larger change to a skill's behaviour, open an issue first with the case it fixes.

## Checks to run before a pull request

```bash
node tests/validate.mjs           # frontmatter, manifests, links, hidden Unicode, secret shapes
node --test tests/*.test.mjs      # relay-lint.mjs and the grading scripts
bash tests/test_install.sh        # installer, in a throwaway HOME
node evals/run.mjs --dry-run      # benchmark suite is well-formed
```

CI runs the same checks plus shellcheck and a Windows install test.

## Rules for this repository

- `relay-lint.mjs` ships as three identical copies, one per skill, so each skill works when installed alone. Edit `skills/relay-plan/scripts/relay-lint.mjs`, then copy it to the other two. A unit test fails if the copies drift.
- Scripts use Node 18+ built-ins only. No npm dependencies, no network.
- A SKILL.md stays under 300 lines. Long examples go to `references/`.
- A change to a skill's behaviour needs a benchmark case that shows it, in `evals/cases.json`, with a deterministic check where one is possible.
- Grading scripts (`evals/checks/*.cjs`) read trial files as text through `evals/checks/_static.cjs`. They must never `require`, `import` or execute anything from the trial directory; `tests/grading-checks.test.mjs` enforces this and checks every script against a right and a wrong solution.
- Benchmark numbers in the docs come from committed files in `evals/results/`. Do not edit numbers by hand, and do not drop a result file that the docs cite.
- Never commit real credentials, even in fixtures. Fixture secrets are fake and must not match the patterns in `tests/validate.mjs`.

## Writing style

Docs read like an engineer explaining their own tool: short sentences, concrete numbers, no marketing words. Keep the English, Portuguese and Spanish READMEs in step; a change to one is a change to all three.

## Running the benchmark

The runner calls the `claude` CLI and spends real money. Start with one case and one repetition:

```bash
node evals/run.mjs --only handoff-write --reps 1 --budget-usd 0.5
```

Results go to `evals/results/` as JSON and markdown.
