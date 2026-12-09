# Tasks

## 1. Spec e testes (vermelho)

- [x] 1.1 Rodar `openspec validate add-spec-delta-reminder --strict` e verificar que passa
- [x] 1.2 Escrever `tests/check-spec-delta.test.ts` com um teste por cenário da spec `spec-delta-reminder` e verificar que falham

## 2. Implementação (verde)

- [x] 2.1 Implementar `scripts/check-spec-delta.mjs` (`analyzeChanges`, `reminderComment` e CLI) até todos os testes passarem
- [x] 2.2 Criar `.github/workflows/spec-reminder.yml` e verificar o YAML com `npm run lint` e um PR de teste

## 3. Fechamento

- [x] 3.1 Criar o ADR 0003 com `npm run new:adr` e preencher as seções
- [x] 3.2 Documentar o lembrete no README, CONTRIBUTING e AGENTS
- [x] 3.3 Arquivar a change com `openspec archive add-spec-delta-reminder --yes` e verificar a spec viva `spec-delta-reminder`
