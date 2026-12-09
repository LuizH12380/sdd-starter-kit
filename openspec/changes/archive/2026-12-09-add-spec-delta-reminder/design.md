# Design

## Context

O kit já valida specs (`openspec validate --all --strict`) e ADRs no CI, mas a validação só olha o que existe, não o que deveria existir. Saber se um PR "precisava" de spec é um julgamento humano (refatoração, correção de typo e dependências não precisam), por isso o lembrete deve informar sem bloquear.

## Goals / Non-Goals

**Goals:**

- Lógica de decisão em uma função pura `analyzeChanges(files, options)` testável sem rede nem git.
- Um único comentário por PR, atualizado a cada push e removido quando deixa de valer.
- Fácil de desligar para o repositório inteiro ou para um PR.

**Non-Goals:**

- Falhar o CI ou exigir aprovação: o lembrete é informativo.
- Verificar se o spec delta corresponde ao código alterado (isso é revisão).
- Rodar em PRs de forks com permissão de escrita (`pull_request_target` executaria código não confiável com token de escrita).

## Decisions

- **Código** = arquivos sob `src/` ou `scripts/` que não sejam Markdown; os prefixos podem ser trocados com `--code src/,lib/` para projetos com outra estrutura. Testes sozinhos não disparam o lembrete.
- **Spec delta** = qualquer `openspec/changes/<id>/specs/<capability>/spec.md`, incluindo `openspec/changes/archive/<id>/...`, porque o PR pode trazer a change já arquivada.
- **Comentário identificado por marcador** HTML `<!-- sdd-spec-reminder -->`: o workflow procura o comentário com o marcador para atualizar ou apagar em vez de criar outro.
- **`gh api` no workflow**, já instalado nos runners, em vez de `actions/github-script` ou actions de terceiros: menos superfície para o Dependabot e para a cadeia de suprimentos.
- **Opt-out** por variável de repositório `SPEC_REMINDER=off` (desliga o job) e rótulo `sem-spec` (trata o PR como sem lembrete e apaga o comentário existente).

## Risks / Trade-offs

- [Falso positivo em refatoração pura] → o comentário explica quando ignorar e como usar o rótulo `sem-spec`.
- [Token sem escrita em forks] → o passo que comenta tem `continue-on-error: true`; o job não fica vermelho.
