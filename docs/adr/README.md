# Architecture Decision Records (ADRs)

Este diretório guarda as decisões arquiteturais do projeto, uma por arquivo, no formato [MADR](https://adr.github.io/madr/) resumido.

## Como criar um ADR

1. Copie [`template.md`](template.md) para `NNNN-titulo-em-kebab-case.md`, usando o próximo número livre com quatro dígitos.
2. Preencha as seções obrigatórias: **Contexto**, **Decisão**, **Alternativas consideradas** e **Consequências**, além das linhas de **Status** e **Data**.
3. Adicione uma linha na tabela abaixo.
4. Rode `npm run check:adr`; o CI executa a mesma verificação.

ADRs não são apagados. Quando uma decisão muda, crie um novo ADR e marque o antigo como `Substituído por [NNNN](NNNN-titulo.md)`.

## Índice

| Nº | Título | Status | Data |
| --- | --- | --- | --- |
| [0001](0001-escolha-de-stack.md) | Escolha de stack do starter kit | Aceito | 2026-12-04 |
