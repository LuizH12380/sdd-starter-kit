# adr-generator Specification

## Purpose

Criar o próximo ADR numerado a partir do template e manter o índice de ADRs atualizado com um único comando (`npm run new:adr`), para que registrar decisões arquiteturais não dependa de passos manuais.

## Requirements

### Requirement: Criar o próximo ADR numerado
The system SHALL create a new ADR file named `NNNN-<slug>.md` in the ADR directory, where `NNNN` is the highest existing ADR number plus one, zero-padded to four digits, and `<slug>` is the title in lowercase ASCII kebab-case.

#### Scenario: Diretório com um ADR
- **WHEN** `docs/adr/` contém `0001-escolha-de-stack.md` e o usuário roda `npm run new:adr -- "Banco de Dados"`
- **THEN** o arquivo `docs/adr/0002-banco-de-dados.md` é criado

#### Scenario: Numeração com buraco
- **WHEN** o diretório contém `0001-a.md` e `0003-c.md` e um ADR é criado com o título `"Próxima"`
- **THEN** o arquivo criado é `0004-proxima.md`

#### Scenario: Título com acentos e pontuação
- **WHEN** um ADR é criado com o título `"Adoção de Filas: RabbitMQ?"`
- **THEN** o nome do arquivo termina em `-adocao-de-filas-rabbitmq.md`

### Requirement: Preencher o ADR a partir do template
The system SHALL build the ADR content from `template.md` in the same directory, replacing the title line with `# NNNN. <título>` and the date line with `- Data: <AAAA-MM-DD>`, and MUST keep every other line of the template unchanged.

#### Scenario: Título e data preenchidos
- **WHEN** um ADR é criado com o título `"Banco de Dados"` e a data `2026-12-07`
- **THEN** o arquivo começa com `# 0002. Banco de Dados`, contém a linha `- Data: 2026-12-07` e mantém as seções do template

#### Scenario: ADR criado passa no check-adr
- **WHEN** um ADR é criado em um diretório válido
- **THEN** `checkAdrs` nesse diretório não retorna erros

#### Scenario: Data padrão
- **WHEN** um ADR é criado sem informar a data
- **THEN** a linha `- Data:` usa a data local de hoje no formato `AAAA-MM-DD`

### Requirement: Atualizar o índice de ADRs
The system SHALL append a row `| [NNNN](NNNN-<slug>.md) | <título> | Proposto | <data> |` to the index table in `README.md` of the ADR directory, right after the last existing ADR row, and MUST NOT change any other line of the index.

#### Scenario: Índice com linhas existentes
- **WHEN** o índice lista o ADR 0001 e o ADR 0002 é criado
- **THEN** a linha do 0002 aparece logo após a linha do 0001 e o restante do índice fica igual

#### Scenario: Índice só com cabeçalho da tabela
- **WHEN** a tabela do índice não tem nenhuma linha de ADR
- **THEN** a linha nova é inserida logo após a linha separadora `| --- |`

### Requirement: Recusar entradas inválidas sem efeitos colaterais
The system MUST fail with a descriptive error and MUST NOT create or modify any file when the title has no letters or digits, the date is not in `AAAA-MM-DD` format, the template or the index is missing, the index has no table, or the target file already exists.

#### Scenario: Título vazio
- **WHEN** um ADR é criado com o título `"  !!  "`
- **THEN** a operação falha com erro mencionando o título e nenhum arquivo é criado

#### Scenario: Data inválida
- **WHEN** um ADR é criado com a data `"07/12/2026"`
- **THEN** a operação falha com erro mencionando o formato `AAAA-MM-DD`

#### Scenario: Template ausente
- **WHEN** o diretório não contém `template.md`
- **THEN** a operação falha com erro mencionando `template.md`

#### Scenario: Índice sem tabela
- **WHEN** o `README.md` do diretório não contém a tabela do índice
- **THEN** a operação falha, nenhum ADR é criado e o índice não é alterado

### Requirement: Interface de linha de comando
The system SHALL expose the generator as `npm run new:adr -- "<título>" [--date AAAA-MM-DD] [--dir <diretório>]`, printing the path of the created file on success and exiting with a non-zero code and an error message on failure.

#### Scenario: Execução com sucesso
- **WHEN** o usuário roda `node scripts/new-adr.mjs "Cache" --dir <dir> --date 2026-12-07`
- **THEN** o processo termina com código 0 e imprime o caminho do ADR criado

#### Scenario: Execução sem título
- **WHEN** o usuário roda `node scripts/new-adr.mjs` sem argumentos
- **THEN** o processo termina com código diferente de 0 e imprime a forma de uso
