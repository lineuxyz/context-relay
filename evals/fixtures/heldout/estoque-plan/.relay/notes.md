# Notes: módulo de estoque

## Findings
- Os testes usam node:test, sem framework (package.json).

## Failed attempts
- 2026-11-28 S2 aceitamos qty como string convertendo com Number() -> "1e3" virava 1000 e passava pela validação. Não converter strings: qty precisa ser Number inteiro de verdade. Retry only if o usuário pedir suporte a strings.

## Log
- 2026-11-28 session: S1 feito, S2 começado e revertido; npm test 2/2.
