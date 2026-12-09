# Tasks

## 1. Spec e testes (vermelho)

- [x] 1.1 Rodar `openspec validate add-adr-supersedes --strict` e verificar que passa
- [x] 1.2 Acrescentar em `tests/new-adr.test.ts` um teste por cenário do requisito de substituição e verificar que falham

## 2. Implementação (verde)

- [x] 2.1 Implementar a opção `supersedes` em `createAdr` e `--supersedes` no CLI até todos os testes passarem
- [x] 2.2 Verificar com `npm run lint` e `npm test`

## 3. Fechamento

- [x] 3.1 Documentar `--supersedes` no índice de ADRs, README, CONTRIBUTING e AGENTS
- [x] 3.2 Arquivar a change com `openspec archive add-adr-supersedes --yes` e verificar a spec viva `adr-generator`
