# Architecture Decision Records (ADRs)

Este diretório guarda as decisões arquiteturais do projeto, uma por arquivo, no formato [MADR](https://adr.github.io/madr/) resumido.

## Como criar um ADR

```bash
npm run new:adr -- "Título da decisão"
```

O comando cria `NNNN-titulo-da-decisao.md` a partir de [`template.md`](template.md) com o próximo número livre, título e data preenchidos e Status `Proposto`, e acrescenta a linha na tabela abaixo. Opções: `--date AAAA-MM-DD` e `--dir <diretório>`.

Depois:

1. Preencha as seções obrigatórias: **Contexto**, **Decisão**, **Alternativas consideradas** e **Consequências**.
2. Quando a decisão for aceita, troque o Status para `Aceito` no ADR e no índice.
3. Rode `npm run check:adr`; o CI executa a mesma verificação.

ADRs não são apagados. Quando uma decisão muda, crie um novo ADR e marque o antigo como `Substituído por [NNNN](NNNN-titulo.md)`.

## Índice

| Nº | Título | Status | Data |
| --- | --- | --- | --- |
| [0001](0001-escolha-de-stack.md) | Escolha de stack do starter kit | Aceito | 2026-12-04 |
| [0002](0002-gerador-de-adrs-sem-dependencias.md) | Gerador de ADRs sem dependências | Aceito | 2026-12-07 |
