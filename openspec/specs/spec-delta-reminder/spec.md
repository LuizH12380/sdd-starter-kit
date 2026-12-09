# spec-delta-reminder Specification

## Purpose

Avisar, sem bloquear o merge, quando um pull request altera código sem trazer spec delta do OpenSpec, para que mudanças de comportamento continuem nascendo como change (`scripts/check-spec-delta.mjs` e o workflow opcional `spec-reminder.yml`).

## Requirements

### Requirement: Detectar mudança de código sem spec delta
Given the list of files changed in a pull request, the system SHALL classify as code every file under the configured code prefixes (default `src/` and `scripts/`) that is not Markdown, SHALL classify as spec delta every file matching `openspec/changes/<id>/specs/<capability>/spec.md` or `openspec/changes/archive/<id>/specs/<capability>/spec.md`, and SHALL report that a reminder is needed only when there is at least one code file and no spec delta.

#### Scenario: Código sem spec delta
- **WHEN** os arquivos alterados são `src/slugify.ts` e `tests/slugify.test.ts`
- **THEN** o lembrete é necessário e a lista de código contém só `src/slugify.ts`

#### Scenario: Código com spec delta
- **WHEN** os arquivos alterados são `scripts/new-adr.mjs` e `openspec/changes/add-x/specs/adr-generator/spec.md`
- **THEN** o lembrete não é necessário

#### Scenario: Change arquivada no mesmo PR
- **WHEN** os arquivos alterados são `src/a.ts` e `openspec/changes/archive/2026-12-09-add-x/specs/a/spec.md`
- **THEN** o lembrete não é necessário

#### Scenario: Só documentação e testes
- **WHEN** os arquivos alterados são `README.md`, `scripts/LEIA.md` e `tests/a.test.ts`
- **THEN** o lembrete não é necessário

#### Scenario: Proposal sem spec delta não conta
- **WHEN** os arquivos alterados são `src/a.ts` e `openspec/changes/add-x/proposal.md`
- **THEN** o lembrete é necessário

#### Scenario: Prefixos de código configuráveis
- **WHEN** os prefixos de código são `lib/` e os arquivos alterados são `src/a.ts` e `lib/b.py`
- **THEN** o lembrete é necessário e a lista de código contém só `lib/b.py`

### Requirement: Gerar o comentário de lembrete
The system SHALL produce a Markdown comment that starts with the marker `<!-- sdd-spec-reminder -->`, lists the code files found, explains how to add an OpenSpec change with a spec delta, and explains how to skip the reminder with the `sem-spec` label.

#### Scenario: Conteúdo do comentário
- **WHEN** o lembrete é necessário para `src/a.ts`
- **THEN** o comentário começa com `<!-- sdd-spec-reminder -->`, cita `src/a.ts`, `openspec/changes/` e o rótulo `sem-spec`

### Requirement: Interface de linha de comando
The system SHALL expose `node scripts/check-spec-delta.mjs [--code <prefixos separados por vírgula>]`, reading changed file paths from standard input (one per line, blank lines ignored), printing the reminder comment to standard output when a reminder is needed and printing nothing otherwise, and SHALL exit with code 0 in both cases.

#### Scenario: CLI com lembrete
- **WHEN** a entrada padrão contém `src/a.ts`
- **THEN** o processo termina com código 0 e imprime o comentário com o marcador

#### Scenario: CLI sem lembrete
- **WHEN** a entrada padrão contém `README.md`
- **THEN** o processo termina com código 0 e não imprime nada

### Requirement: Workflow que mantém um único comentário no PR
The repository SHALL provide a GitHub Actions workflow that runs the script on the files changed between the base and the head of each pull request and keeps a single reminder comment identified by the marker, creating or updating it when a reminder is needed and deleting it when it is no longer needed.

#### Scenario: PR sem spec delta
- **WHEN** um PR altera `src/` sem spec delta
- **THEN** o workflow publica um comentário com o marcador e termina com sucesso

#### Scenario: Spec delta adicionado depois
- **WHEN** um novo push no mesmo PR acrescenta o spec delta
- **THEN** o comentário com o marcador é removido

### Requirement: Workflow opcional e não bloqueante
The workflow MUST NOT fail the pull request because of the reminder, MUST treat a pull request with the `sem-spec` label as not needing a reminder, and MUST be skipped when the repository variable `SPEC_REMINDER` is `off`.

#### Scenario: Rótulo sem-spec
- **WHEN** o PR recebe o rótulo `sem-spec`
- **THEN** o comentário com o marcador é removido e nenhum outro é criado

#### Scenario: Desligado no repositório
- **WHEN** a variável de repositório `SPEC_REMINDER` vale `off`
- **THEN** o job do workflow não é executado
