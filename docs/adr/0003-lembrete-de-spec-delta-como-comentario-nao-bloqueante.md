# 0003. Lembrete de spec delta como comentário não bloqueante

- Status: Aceito
- Data: 2026-12-09
- Decisores: Luiz Henrique de Jesus

## Contexto

O fluxo do kit exige uma change do OpenSpec para toda mudança de comportamento, mas só o checklist do template de PR lembra disso. Um PR pode alterar `src/` ou `scripts/` sem spec delta e o revisor só percebe lendo a lista de arquivos. Ao mesmo tempo, nem toda mudança de código altera comportamento (refatoração, atualização de dependência, correção de texto), então uma regra automática sempre terá falsos positivos.

## Decisão

Vamos usar um workflow opcional, `.github/workflows/spec-reminder.yml`, que roda `scripts/check-spec-delta.mjs` sobre os arquivos alterados do PR e mantém **um único comentário** de lembrete (criado, atualizado ou apagado a cada evento, identificado pelo marcador `<!-- sdd-spec-reminder -->`). O workflow não falha o PR. Pode ser desligado no repositório com a variável `SPEC_REMINDER=off` e, por PR, com o rótulo `sem-spec`. A lógica fica num script próprio sem dependências, testado com vitest (capability `spec-delta-reminder`), e o comentário é feito com o `gh` já instalado nos runners.

## Alternativas consideradas

- **Check obrigatório que falha o PR**: garante o fluxo, mas pune refatorações e PRs do Dependabot, e incentiva spec delta vazio só para passar.
- **`actions/github-script` ou actions de terceiros de comentário fixo**: menos shell, porém mais uma dependência na cadeia de suprimentos e no Dependabot para algo que o `gh api` resolve.
- **`pull_request_target` para comentar também em PRs de forks**: daria token de escrita a um job que lê código do fork; o risco não compensa um lembrete.
- **Só o checklist do template de PR**: zero manutenção, mas depende de memória, que é o problema original.

## Consequências

- Positivas: o lembrete aparece no PR sem bloquear; o comentário some sozinho quando o spec delta chega ou o rótulo `sem-spec` é aplicado.
- Positivas: regra de decisão testável localmente (`git diff --name-only main... | node scripts/check-spec-delta.mjs`).
- Negativas: o workflow precisa de `pull-requests: write`; em PRs de forks o token é só leitura e o comentário não é publicado (o resultado vai só para o resumo do job).
- Neutras: projetos com código fora de `src/` e `scripts/` ajustam `CODE_PREFIXES` no workflow.

## Referências

- Spec viva em [`openspec/specs/spec-delta-reminder/spec.md`](../../openspec/specs/spec-delta-reminder/spec.md) (após o arquivamento da change `add-spec-delta-reminder`).
- Workflow em [`.github/workflows/spec-reminder.yml`](../../.github/workflows/spec-reminder.yml).
