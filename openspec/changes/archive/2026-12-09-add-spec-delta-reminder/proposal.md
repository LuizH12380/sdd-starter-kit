# Proposal

## Why

O fluxo do kit pede que toda mudança de comportamento nasça como change do OpenSpec, mas nada avisa quando um PR altera código sem trazer spec delta. O checklist do template de PR depende de quem abre o PR lembrar de marcá-lo, e o revisor só percebe a falta lendo a lista de arquivos.

## What Changes

- Novo script `scripts/check-spec-delta.mjs` que recebe a lista de arquivos alterados (um por linha, na entrada padrão) e decide se o PR mexe em código (`src/` ou `scripts/`) sem nenhum spec delta em `openspec/changes/<id>/specs/<capability>/spec.md` (inclusive changes arquivadas no mesmo PR). Quando falta spec delta, imprime o texto do comentário em Markdown; caso contrário, não imprime nada.
- Novo workflow opcional `.github/workflows/spec-reminder.yml`: em PRs, roda o script sobre `git diff --name-only base...head` e mantém **um único** comentário de lembrete no PR (cria, atualiza ou apaga quando o spec delta aparece). Não bloqueia o merge. Desliga com a variável de repositório `SPEC_REMINDER=off` ou, por PR, com o rótulo `sem-spec`.
- Testes em `tests/check-spec-delta.test.ts`, um por cenário.
- ADR 0003 registrando a escolha de comentário não bloqueante com script próprio e `gh`, sem actions de terceiros.

## Capabilities

### New Capabilities

- `spec-delta-reminder`: detectar PR com mudança de código sem spec delta e gerar o comentário de lembrete.

### Modified Capabilities

<!-- nenhuma -->

## Impact

- Código novo em `scripts/` e `tests/`; workflow novo; nenhuma dependência nova.
- O workflow precisa de `pull-requests: write`; em PRs de forks o token é só leitura e o passo de comentário é ignorado sem falhar.
- README, CONTRIBUTING e AGENTS passam a citar o lembrete e como desligá-lo.
