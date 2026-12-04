# example-slugify Specification

## Purpose

Gerar identificadores legíveis para URLs (slugs) a partir de títulos e nomes digitados por pessoas, servindo de exemplo mínimo do fluxo de Spec-Driven Development do kit.

## Requirements

### Requirement: Gerar slug a partir de texto
The system SHALL convert any input text into a slug containing only lowercase ASCII letters, digits and single hyphens, with no hyphen at the start or end.

#### Scenario: Texto com maiúsculas e pontuação
- **WHEN** `slugify` recebe `"Olá, Mundo!"`
- **THEN** o resultado é `"ola-mundo"`

#### Scenario: Separadores repetidos e espaços nas pontas
- **WHEN** `slugify` recebe `"  --Spec   Driven__Development--  "`
- **THEN** o resultado é `"spec-driven-development"`

#### Scenario: Números são preservados
- **WHEN** `slugify` recebe `"Node 22 LTS"`
- **THEN** o resultado é `"node-22-lts"`

### Requirement: Remover acentos e diacríticos
The system SHALL replace accented Latin letters with their unaccented ASCII equivalent and MUST discard characters that have no ASCII equivalent.

#### Scenario: Acentos e cedilha do português
- **WHEN** `slugify` recebe `"Ação, Reação e Pão de Açúcar"`
- **THEN** o resultado é `"acao-reacao-e-pao-de-acucar"`

#### Scenario: Texto sem nenhum caractere aproveitável
- **WHEN** `slugify` recebe `"!!! ★ ???"`
- **THEN** o resultado é a string vazia `""`

### Requirement: Limitar o tamanho do slug
The system SHALL accept an optional `maxLength` option that limits the slug length, and MUST NOT leave a trailing hyphen after truncation.

#### Scenario: Corte no meio de uma palavra
- **WHEN** `slugify` recebe `"Spec Driven Development"` com `maxLength` 10
- **THEN** o resultado é `"spec-drive"`

#### Scenario: Corte logo depois de um separador
- **WHEN** `slugify` recebe `"Spec Driven Development"` com `maxLength` 5
- **THEN** o resultado é `"spec"`

#### Scenario: maxLength inválido
- **WHEN** `slugify` recebe qualquer texto com `maxLength` 0, negativo ou não inteiro
- **THEN** a função lança `RangeError`
