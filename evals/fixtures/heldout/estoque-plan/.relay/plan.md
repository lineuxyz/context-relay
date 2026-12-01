# Plan: módulo de estoque
Updated: 2026-11-28

## Goal
Funções de estoque em src/, uma por arquivo, cada uma com teste em test/. Done when: `npm test` passa com testes para todas.

## Constraints
- Sem dependências novas (usuário).
- CommonJS, como o resto do repo.

## Steps
- [x] S1 parseSku(str) (src/sku.js) - npm test 2/2
- [ ] S2 restock(stock, qty) (src/restock.js + test/restock.test.js)
- [ ] S3 seção "API" no README.md

## Next
S2: criar src/restock.js exportando `restock(stock, qty)` e a constante `MAX_STOCK = 500`. Retorna o novo saldo `stock + qty`, limitado a MAX_STOCK (nunca passa de 500). `qty` tem que ser um Number inteiro maior que 0; qualquer outra coisa lança RangeError. Teste em test/restock.test.js.

## Decisions
- 2026-11-28 teto de 500 unidades por SKU porque o depósito só tem 500 posições por corredor (usuário)
