# Como contribuir

Este projeto segue **Spec-Driven Development**: a especificação vem antes do código, e cada decisão importante fica registrada no repositório. O fluxo tem cinco passos.

## 1. Propor uma change

Toda mudança de comportamento começa como uma *change* do [OpenSpec](https://github.com/Fission-AI/OpenSpec):

```bash
npm i -g @fission-ai/openspec@2.2.0
openspec new change add-minha-feature   # ou use /openspec-propose no Claude Code
```

A pasta `openspec/changes/add-minha-feature/` deve conter:

- `proposal.md`: por que a mudança existe e o que muda.
- `design.md`: decisões técnicas e alternativas (opcional para mudanças triviais).
- `tasks.md`: checklist de implementação, com a forma de verificar cada item.
- `specs/<capability>/spec.md`: requisitos (`### Requirement:`) com frase normativa usando SHALL/MUST e cenários `#### Scenario:` em **WHEN**/**THEN**.

Valide antes de abrir o PR:

```bash
openspec validate add-minha-feature --strict
```

## 2. Revisar a spec

Abra um PR (pode ser rascunho) só com a change. Se o PR alterar `src/` ou `scripts/` sem spec delta, o workflow opcional `Spec reminder` comenta lembrando; quando não há mudança de comportamento, aplique o rótulo `sem-spec` e o comentário some. A revisão discute **o quê** e **por quê** antes do **como**: requisitos ambíguos, cenários faltando, impacto. Ajuste a spec até haver acordo.

## 3. Implementar com TDD

1. Transforme cada cenário da spec em um teste em `tests/` e confirme que ele falha (`npm test`).
2. Escreva o código mínimo em `src/` para passar.
3. Refatore com os testes verdes e marque as tarefas como `[x]` em `tasks.md`.
4. Rode a verificação completa: `npm run check`.

## 4. Arquivar a change

Depois do merge, arquive a change para que a spec viva em `openspec/specs/` reflita o sistema atual:

```bash
openspec archive add-minha-feature --yes
```

Faça isso em um commit próprio (`chore(openspec): arquiva add-minha-feature`).

## 5. Registrar ADR quando houver decisão arquitetural

Nova dependência, mudança de padrão, banco, infraestrutura ou qualquer escolha difícil de desfazer vira um ADR:

1. Rode `npm run new:adr -- "Título da decisão"`: o comando cria `docs/adr/NNNN-titulo-da-decisao.md` a partir do [template](docs/adr/template.md) e acrescenta a linha no índice [`docs/adr/README.md`](docs/adr/README.md).
2. Preencha Contexto, Decisão, Alternativas consideradas e Consequências.
3. Rode `npm run check:adr`.

Se a decisão substitui outra, use `npm run new:adr -- --supersedes NNNN "Título"`: o ADR antigo não é apagado, ganha o Status `Substituído por [...]` (também no índice) e o novo ganha a linha `- Substitui: [...]`.

## Commits e PRs

- Commits pequenos em [Conventional Commits](https://www.conventionalcommits.org/pt-br/), em português: `feat:`, `fix:`, `test:`, `docs:`, `ci:`, `chore:`.
- O template de PR traz o checklist de spec, ADR e testes; o CI precisa estar verde para o merge.
