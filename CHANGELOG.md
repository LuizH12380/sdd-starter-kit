# Changelog

Todas as mudanças relevantes deste projeto são documentadas aqui.

O formato segue o [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/) e o projeto adota [Versionamento Semântico](https://semver.org/lang/pt-BR/).

## [Não lançado]

## [0.2.0] - 2026-12-07

### Adicionado

- `npm run new:adr -- "Título"` (`scripts/new-adr.mjs`): cria o próximo ADR numerado a partir de `docs/adr/template.md`, preenche título e data e acrescenta a linha no índice. Especificado na capability `adr-generator` do OpenSpec e coberto por testes.
- Workflow `Template` (`.github/workflows/template.yml`) e `scripts/smoke-template.sh`: geram um projeto a partir do template numa pasta temporária, com e sem o exemplo `slugify`, e rodam lint, testes, `new:adr` e `openspec validate --all --strict` nele.
- ADR 0002: gerador de ADRs sem dependências.
- `.devcontainer/devcontainer.json` com Node 22 e o CLI do OpenSpec (VS Code Dev Containers e Codespaces).
- `.github/dependabot.yml` (npm, GitHub Actions e devcontainer, semanal), `SECURITY.md` e este `CHANGELOG.md`.

### Alterado

- README, `CONTRIBUTING.md`, `AGENTS.md` e o índice de ADRs passam a indicar `npm run new:adr` em vez de copiar o template à mão.

## [0.1.0] - 2026-12-04

### Adicionado

- OpenSpec inicializado em português, com `context` do projeto em `openspec/config.yaml`.
- Template MADR, índice e ADR 0001 (escolha de stack) em `docs/adr/`.
- Módulo de exemplo `slugify` feito com TDD a partir da spec `example-slugify` (change `add-example-slugify` arquivada).
- `scripts/check-adr.mjs` (`npm run check:adr`): valida seções obrigatórias, Status, Data, numeração e presença no índice dos ADRs.
- CI com typecheck, markdownlint, validação de ADRs, testes, `openspec validate --all --strict` e checagem offline de links.
- `AGENTS.md`, `CONTRIBUTING.md`, template de PR e issue forms (proposta de change, bug, decisão arquitetural).

[Não lançado]: https://github.com/LuizH12380/sdd-starter-kit/compare/v0.2.0...HEAD
[0.2.0]: https://github.com/LuizH12380/sdd-starter-kit/compare/23dd1f0...v0.2.0
[0.1.0]: https://github.com/LuizH12380/sdd-starter-kit/tree/23dd1f0
