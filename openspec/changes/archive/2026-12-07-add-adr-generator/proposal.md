# Proposal

## Why

Criar um ADR hoje exige quatro passos manuais (descobrir o próximo número, copiar o template, ajustar título e data, acrescentar a linha no índice). Cada passo esquecido vira erro no `check:adr` do CI, e o atrito faz a equipe pular o ADR. Além disso, nada no CI garante que o **template em si** continua funcionando para quem clica em "Use this template" e segue o roteiro "O que trocar primeiro" do README.

## What Changes

- Novo script `scripts/new-adr.mjs`, exposto como `npm run new:adr -- "Título"`, que cria `docs/adr/NNNN-titulo-em-kebab-case.md` a partir de `docs/adr/template.md` com o próximo número livre, título e data preenchidos, e acrescenta a linha correspondente no índice `docs/adr/README.md`.
- Testes em `tests/new-adr.test.ts`, um por cenário da spec, usando diretórios temporários.
- Novo script `scripts/smoke-template.sh` e workflow `.github/workflows/template.yml`, que copiam os arquivos versionados do template para uma pasta temporária, simulam um projeto novo (com e sem o exemplo `slugify`) e rodam lint, testes, `new:adr` e `openspec validate --all --strict` nele.
- ADR 0002 registrando a decisão de gerar ADRs com um script próprio, sem dependências.

## Capabilities

### New Capabilities

- `adr-generator`: criação do próximo ADR numerado a partir do template, com atualização do índice.

### Modified Capabilities

<!-- nenhuma -->

## Impact

- Código novo em `scripts/` e `tests/`; nenhuma dependência nova (runtime ou dev).
- Novo workflow de CI; o workflow existente não muda.
- README, CONTRIBUTING e AGENTS passam a indicar `npm run new:adr` em vez da cópia manual do template.
