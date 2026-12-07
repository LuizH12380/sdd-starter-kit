# 0002. Gerador de ADRs sem dependências

- Status: Aceito
- Data: 2026-12-07
- Decisores: Luiz Henrique de Jesus

## Contexto

Criar um ADR exigia quatro passos manuais: descobrir o próximo número, copiar o template, ajustar título e data e acrescentar a linha no índice. Cada esquecimento quebrava o `check:adr` no CI, e o atrito incentivava pular o registro da decisão. O kit também se propõe a não ter dependências de runtime e a manter um único toolchain (Node), conforme o [ADR 0001](0001-escolha-de-stack.md).

## Decisão

Vamos usar um script próprio, `scripts/new-adr.mjs` (exposto como `npm run new:adr -- "Título"`), escrito só com módulos nativos do Node. Ele cria `NNNN-titulo.md` a partir de `docs/adr/template.md` com o maior número existente + 1, preenche título e data e acrescenta a linha no índice, sem reescrever o resto do arquivo. O comportamento está especificado na capability `adr-generator` do OpenSpec e coberto por testes que também rodam o `check-adr` sobre o resultado.

Junto com ele, o workflow `template.yml` passa a gerar um projeto a partir do template numa pasta temporária (com e sem o exemplo `slugify`) e roda a verificação completa, para garantir que o template continua utilizável.

## Alternativas consideradas

- **adr-tools (npryce)**: popular, mas é shell script com formato próprio (Nygard), exige instalação fora do npm e não conhece o índice em tabela nem as seções em português.
- **log4brains**: gera site e índice, mas traz muitas dependências e um formato de pasta próprio; pesado demais para um template enxuto.
- **Regenerar o índice inteiro a partir dos arquivos**: evita divergência, porém apaga texto escrito à mão no índice; o `check:adr` já detecta divergências.
- **Continuar manual**: zero código, mas mantém o atrito que motivou a decisão.

## Consequências

- Positivas: criar um ADR vira um comando; o arquivo gerado já passa no `check:adr`.
- Positivas: sem dependências novas; o script não importa nada de `src/`, então continua funcionando quando o exemplo é apagado.
- Negativas: mais um script para manter; mudanças no formato do template ou do índice precisam ser refletidas nele (os testes acusam).
- Neutras: ADRs nascem com Status `Proposto`; aceitar é uma edição manual revisada em PR.

## Referências

- Spec viva em [`openspec/specs/adr-generator/spec.md`](../../openspec/specs/adr-generator/spec.md) (após o arquivamento da change `add-adr-generator`).
- Workflow de validação do template em [`.github/workflows/template.yml`](../../.github/workflows/template.yml).
