## Resumo

<!-- O que este PR muda e por quê. -->

## Change do OpenSpec

<!-- Ex.: openspec/changes/add-minha-feature -->

- Change: `openspec/changes/...`

## Checklist

### Spec

- [ ] A mudança de comportamento tem change em `openspec/changes/` (ou o PR não altera comportamento)
- [ ] `openspec validate --all --strict` passa
- [ ] Os cenários cobrem casos de erro e bordas relevantes
- [ ] Após o merge, a change será arquivada com `openspec archive <id> --yes`

### ADR

- [ ] Não há decisão arquitetural neste PR, **ou**
- [ ] Novo ADR em `docs/adr/` listado no índice (`npm run check:adr` passa)

### Testes

- [ ] Os testes foram escritos a partir dos cenários da spec antes do código
- [ ] `npm test` passa sem acessar rede externa
- [ ] `npm run lint` passa (typecheck, markdownlint, ADRs)

### Documentação

- [ ] README/CONTRIBUTING atualizados se o uso mudou
