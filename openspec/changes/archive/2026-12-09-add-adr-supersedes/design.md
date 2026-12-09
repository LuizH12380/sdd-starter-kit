# Design

## Context

O `createAdr` (capability `adr-generator`) já cria o ADR e acrescenta a linha no índice, validando tudo antes de escrever. O design da change `add-adr-generator` deixou "marcar um ADR como Substituído por" como non-goal para uma change futura; esta é ela. O template já documenta o valor `Substituído por [NNNN](NNNN-titulo.md)` no comentário da linha Status.

## Goals / Non-Goals

**Goals:**

- Uma opção `supersedes` em `createAdr` e `--supersedes NNNN` no CLI, aceitando `7` ou `0007`.
- Link nos dois sentidos: o novo aponta para o antigo (`- Substitui:`) e o antigo aponta para o novo (Status), além do índice.
- Mesma garantia de hoje: ou tudo é escrito, ou nada é.

**Non-Goals:**

- Substituir vários ADRs de uma vez ou desfazer uma substituição.
- Alterar outras seções do ADR antigo (Referências, texto): a mudança é só a linha Status.

## Decisions

- **Onde fica o link do novo para o antigo**: linha de metadado `- Substitui: [NNNN](arquivo)` logo após `- Data:`, no mesmo bloco de Status/Data, para ser visível no topo do arquivo e simples de achar com grep.
- **Linha Status do antigo é trocada inteira**, incluindo o comentário HTML que vem do template, porque o comentário só lista os valores possíveis.
- **Índice**: a linha do ADR antigo é localizada pelo prefixo `| [NNNN](`; só a penúltima célula (Status) é trocada, preservando título e data. Se a linha não existir, o comando falha em vez de criar um índice inconsistente.
- **ADR já substituído** (Status começando com `Substituído`) é recusado: substituir de novo apagaria o link anterior; o caminho certo é substituir o ADR mais recente da cadeia.
- **Ordem de escrita**: todo o conteúdo (ADR novo, ADR antigo e índice) é calculado em memória antes; depois grava o ADR novo com a flag `wx`, o antigo e por último o índice.

## Risks / Trade-offs

- [Índice editado à mão com outro formato de linha] → falha com mensagem clara; `check:adr` continua sendo a verificação final.
- [Status com `|`] → impossível no formato de tabela atual; a célula é identificada pelas duas últimas barras da linha.
