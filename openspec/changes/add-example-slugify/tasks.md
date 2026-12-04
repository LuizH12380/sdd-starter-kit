# Tasks

## 1. Testes (vermelho)

- [x] 1.1 Escrever `tests/slugify.test.ts` com um teste por cenário da spec `example-slugify` e verificar que todos falham
- [x] 1.2 Rodar `openspec validate add-example-slugify --strict` e verificar que passa

## 2. Implementação (verde)

- [x] 2.1 Implementar `src/slugify.ts` até todos os testes passarem
- [x] 2.2 Rodar `npm run typecheck` e verificar que não há erros de tipo

## 3. Fechamento

- [ ] 3.1 Documentar o uso do exemplo no README
- [ ] 3.2 Arquivar a change com `openspec archive add-example-slugify --yes` e verificar que `openspec/specs/example-slugify/spec.md` existe
