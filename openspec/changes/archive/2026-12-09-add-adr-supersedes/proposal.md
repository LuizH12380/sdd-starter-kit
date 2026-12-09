# Proposal

## Why

Quando uma decisão muda, o índice de ADRs pede para criar um ADR novo e marcar o antigo como `Substituído por [NNNN](NNNN-titulo.md)`. Hoje isso é manual em três lugares (Status do ADR antigo, referência no ADR novo e coluna Status do índice) e é fácil esquecer um deles, deixando o histórico de decisões sem rastreabilidade nos dois sentidos.

## What Changes

- `npm run new:adr -- --supersedes NNNN "Título"` cria o próximo ADR como hoje e, além disso:
  - acrescenta no ADR novo a linha `- Substitui: [NNNN](NNNN-antigo.md)` logo após a linha `- Data:`;
  - troca a linha `- Status:` do ADR antigo por `- Status: Substituído por [MMMM](MMMM-novo.md)`;
  - troca a coluna Status da linha do ADR antigo no índice por `Substituído por [MMMM](MMMM-novo.md)`.
- Validação completa antes de escrever: ADR antigo inexistente, já substituído, sem linha `- Status:` ou ausente do índice fazem o comando falhar sem alterar nenhum arquivo.
- Testes novos em `tests/new-adr.test.ts`, um por cenário.

## Capabilities

### New Capabilities

<!-- nenhuma -->

### Modified Capabilities

- `adr-generator`: nova opção `--supersedes` que marca o ADR antigo como substituído.

## Impact

- `scripts/new-adr.mjs` e `tests/new-adr.test.ts`; nenhuma dependência nova.
- Documentação do índice de ADRs, README, CONTRIBUTING e AGENTS passam a citar `--supersedes`.
