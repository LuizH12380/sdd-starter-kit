# Proposal

## Why

O starter kit precisa de um exemplo mínimo e real que mostre o fluxo completo de Spec-Driven Development: spec escrita antes, testes derivados dos cenários, implementação, CI e arquivamento da change. Sem um exemplo, quem usa o template não vê como as peças se conectam.

## What Changes

- Novo módulo `src/slugify.ts` que converte um texto livre em um slug para URLs (`"Olá, Mundo!"` vira `"ola-mundo"`).
- Opção `maxLength` para limitar o tamanho do slug sem deixar hífen sobrando no fim.
- Testes em `tests/slugify.test.ts`, um por cenário da spec.

## Capabilities

### New Capabilities

- `example-slugify`: geração de slugs ASCII a partir de texto em qualquer idioma latino, com limite opcional de tamanho.

### Modified Capabilities

<!-- nenhuma -->

## Impact

- Código novo em `src/` e `tests/`; nenhuma dependência de runtime.
- O módulo é apenas um exemplo: quem usar o template pode removê-lo junto com a spec `example-slugify`.
