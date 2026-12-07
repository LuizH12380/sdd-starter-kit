# Design

## Context

Ver proposal.md (Why). O `scripts/check-adr.mjs` já define as regras que um ADR precisa cumprir (nome `NNNN-kebab.md`, título `# NNNN. `, linhas `- Status:` e `- Data:`, seções obrigatórias e presença no índice). O gerador precisa produzir arquivos que passem nessa verificação sem edição manual da parte estrutural.

## Goals / Non-Goals

**Goals:**

- Função pura de I/O local `createAdr({ dir, title, date })`, testável com diretórios temporários, e um CLI fino em volta dela.
- Saída sempre aceita pelo `check:adr` logo após a criação.
- Nenhuma dependência nova: só `node:fs` e `node:path`.

**Non-Goals:**

- Editar ou substituir ADRs existentes (ex.: marcar um ADR como `Substituído por`). Fica para uma change futura.
- Regenerar o índice inteiro a partir dos arquivos: o script só acrescenta a linha nova, preservando o texto que a equipe escreveu.

## Decisions

- **Próximo número** = maior número existente + 1 (não o primeiro buraco), para que ADRs removidos por engano não tenham o número reaproveitado com outro significado.
- **Slug do arquivo** gerado por uma função interna (NFKD + remoção de diacríticos + `[a-z0-9]` separados por hífen), sem importar `src/slugify.ts`: o exemplo `slugify` existe para ser apagado por quem usa o template, e o gerador não pode quebrar quando isso acontecer.
- **Status inicial** = `Proposto`, mantido do template; a data padrão é a data local de hoje (`AAAA-MM-DD`), sobrescrevível com `--date` para tornar a saída reprodutível em testes e exemplos.
- **Índice**: a linha nova é inserida logo após a última linha da tabela que começa com `| [`; se a tabela ainda não tiver linhas de ADR, entra logo após a linha separadora `| --- |`. Sem tabela, o script falha em vez de adivinhar o formato.
- **Escrita segura**: o arquivo é criado com a flag `wx` (falha se existir) e o índice só é reescrito depois que o ADR foi escrito com sucesso.
- **Validação do template no CI**: `scripts/smoke-template.sh` usa `git archive HEAD` para copiar só o que está versionado (como faz o "Use this template"), roda `npm ci`, renomeia o pacote, opcionalmente remove o exemplo seguindo o README, cria um ADR com `new:adr` e roda `npm run check`. O workflow usa uma matriz `com-exemplo` / `sem-exemplo`.

## Risks / Trade-offs

- [Índice com formato muito diferente do original] → o script falha com mensagem clara; o `check:adr` continua sendo a fonte da verdade.
- [Duas pessoas criando ADR em branches paralelas geram o mesmo número] → o `check:adr` acusa número repetido no merge; resolve-se renumerando um deles.
