# AGENTS.md

Instruções para agentes de código (Claude Code, Codex, Copilot etc.) neste repositório.

## Fluxo obrigatório

1. Mudança de comportamento começa por uma change do OpenSpec em `openspec/changes/<id>/` (proposal, design, tasks, spec delta). Não implemente sem spec.
2. Escreva os testes a partir dos cenários da spec **antes** do código (`tests/<modulo>.test.ts`) e confirme que falham.
3. Implemente o mínimo para passar; marque as tarefas em `tasks.md` com `[x]`.
4. Decisão arquitetural (nova dependência, padrão, infraestrutura) exige ADR em `docs/adr/` e linha no índice.
5. Depois do merge: `openspec archive <id> --yes`.

## Comandos

- `npm test`: testes (vitest).
- `npm run lint`: typecheck, markdownlint e `check:adr`.
- `npm run check`: tudo acima mais `openspec validate --all --strict`.

## Convenções

- TypeScript estrito, ESM, Node 22. Sem dependências de runtime sem ADR.
- Artefatos e docs em português do Brasil; frases normativas da spec com SHALL/MUST em inglês.
- Commits em Conventional Commits, em português.
- Testes não acessam rede externa.
