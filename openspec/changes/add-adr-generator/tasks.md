# Tasks

## 1. Spec e testes (vermelho)

- [x] 1.1 Rodar `openspec validate add-adr-generator --strict` e verificar que passa
- [x] 1.2 Escrever `tests/new-adr.test.ts` com um teste por cenário da spec `adr-generator` e verificar que falham

## 2. Implementação (verde)

- [ ] 2.1 Implementar `scripts/new-adr.mjs` (função `createAdr` e CLI) até todos os testes passarem
- [ ] 2.2 Adicionar o script `new:adr` ao `package.json` e verificar com `npm run lint`

## 3. Validação do template

- [ ] 3.1 Criar `scripts/smoke-template.sh` e verificar localmente nas variantes `com-exemplo` e `sem-exemplo`
- [ ] 3.2 Criar `.github/workflows/template.yml` com a matriz das duas variantes

## 4. Fechamento

- [ ] 4.1 Criar o ADR 0002 usando `npm run new:adr` e preencher as seções
- [ ] 4.2 Atualizar README, CONTRIBUTING e AGENTS com o novo comando
- [ ] 4.3 Arquivar a change com `openspec archive add-adr-generator --yes` e verificar que `openspec/specs/adr-generator/spec.md` existe
