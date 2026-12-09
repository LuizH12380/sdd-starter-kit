## ADDED Requirements

### Requirement: Substituir um ADR existente
When the `supersedes` option is given with an existing ADR number, the system SHALL create the new ADR as usual and additionally SHALL add the line `- Substitui: [NNNN](NNNN-antigo.md)` right after the `- Data:` line of the new ADR, SHALL replace the `- Status:` line of the old ADR with `- Status: Substituído por [MMMM](MMMM-novo.md)`, and SHALL replace the Status cell of the old ADR row in the index with `Substituído por [MMMM](MMMM-novo.md)`, keeping every other line unchanged.

#### Scenario: Substituição com links nos dois sentidos
- **WHEN** o diretório contém `0001-a.md` com Status `Aceito` e o usuário cria o ADR `"Nova stack"` com `supersedes` `0001`
- **THEN** `0002-nova-stack.md` contém a linha `- Substitui: [0001](0001-a.md)` logo após `- Data:` e `0001-a.md` passa a ter a linha `- Status: Substituído por [0002](0002-nova-stack.md)`

#### Scenario: Índice atualizado
- **WHEN** o ADR 0002 é criado substituindo o 0001
- **THEN** a coluna Status da linha do 0001 no índice vira `Substituído por [0002](0002-nova-stack.md)`, a linha do 0002 é acrescentada com Status `Proposto` e o restante do índice fica igual

#### Scenario: Número sem zeros à esquerda
- **WHEN** o usuário informa `supersedes` `1`
- **THEN** o ADR substituído é o `0001`

#### Scenario: Resultado passa no check-adr
- **WHEN** um ADR é criado substituindo outro em um diretório válido
- **THEN** `checkAdrs` nesse diretório não retorna erros

### Requirement: Recusar substituição inválida sem efeitos colaterais
The system MUST fail with a descriptive error and MUST NOT create or modify any file when the `supersedes` value is not a number of up to four digits, no ADR has that number, the old ADR is already superseded, the old ADR has no `- Status:` line, or the index has no row for the old ADR.

#### Scenario: ADR inexistente
- **WHEN** o usuário cria um ADR com `supersedes` `0042` e não existe ADR 0042
- **THEN** a operação falha com erro mencionando `0042` e nenhum arquivo é criado ou alterado

#### Scenario: ADR já substituído
- **WHEN** o ADR 0001 já tem Status `Substituído por [0002](0002-b.md)` e o usuário tenta substituí-lo de novo
- **THEN** a operação falha com erro mencionando que o ADR já foi substituído e nenhum arquivo é alterado

#### Scenario: Valor inválido
- **WHEN** o usuário informa `supersedes` `abc`
- **THEN** a operação falha com erro mencionando o formato `NNNN`

#### Scenario: ADR antigo fora do índice
- **WHEN** o ADR 0001 existe mas não tem linha no índice
- **THEN** a operação falha com erro mencionando o índice e nenhum arquivo é alterado

### Requirement: Opção de linha de comando para substituição
The system SHALL accept `npm run new:adr -- --supersedes NNNN "<título>"` and, on success, SHALL print the path of the created ADR and a message saying which ADR was marked as superseded.

#### Scenario: CLI com --supersedes
- **WHEN** o usuário roda `node scripts/new-adr.mjs --supersedes 0001 "Nova stack" --dir <dir> --date 2026-12-09`
- **THEN** o processo termina com código 0, imprime o caminho do ADR criado e informa que o ADR 0001 foi marcado como substituído
