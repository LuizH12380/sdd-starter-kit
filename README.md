# sdd-starter-kit

[![CI](https://github.com/LuizH12380/sdd-starter-kit/actions/workflows/ci.yml/badge.svg)](https://github.com/LuizH12380/sdd-starter-kit/actions/workflows/ci.yml)
[![Licença: MIT](https://img.shields.io/badge/licen%C3%A7a-MIT-blue.svg)](LICENSE)

Template de repositório pronto para **Spec-Driven Development**: OpenSpec configurado, ADRs no formato MADR, testes, CI que valida specs e documentação, e templates de PR e issue que lembram de spec, ADR e testes.

## O que é

Um ponto de partida para projetos em que **a especificação vem antes do código** e as decisões ficam versionadas junto dele. Já vem com:

- [`openspec/`](openspec/): OpenSpec inicializado em português, com `context` preenchido e uma spec viva de exemplo ([`example-slugify`](openspec/specs/example-slugify/spec.md)) e a change que a originou arquivada em [`openspec/changes/archive/`](openspec/changes/archive/).
- [`docs/adr/`](docs/adr/): [template MADR](docs/adr/template.md), [índice](docs/adr/README.md) e o [ADR 0001](docs/adr/0001-escolha-de-stack.md) com a escolha de stack do próprio kit.
- `src/` e `tests/`: um módulo de exemplo (`slugify`) em TypeScript, feito com TDD a partir dos cenários da spec.
- [`scripts/check-adr.mjs`](scripts/check-adr.mjs): valida que todo ADR tem as seções obrigatórias, Status, Data e está no índice.
- [CI](.github/workflows/ci.yml): typecheck, markdownlint, ADRs, testes, `openspec validate --all --strict` e checagem de links locais.
- [`AGENTS.md`](AGENTS.md), [`CONTRIBUTING.md`](CONTRIBUTING.md), [template de PR](.github/pull_request_template.md) e [templates de issue](.github/ISSUE_TEMPLATE/).

## Por que existe

Exercita três práticas de engenharia que costumam ficar só na teoria:

- **OpenSpec / Spec-Driven Development**: cada mudança nasce como uma *change* com proposta, design, tarefas e requisitos testáveis (SHALL/MUST + cenários WHEN/THEN). Agentes de IA e pessoas trabalham a partir do mesmo contrato.
- **ADR (Architecture Decision Records)**: o "por que escolhemos isso" fica no repositório, com alternativas e consequências, em vez de se perder em conversas.
- **Docs as Code**: documentação em Markdown, revisada em PR e verificada no CI como qualquer código.

## Como usar este template

Pelo GitHub, clique em **Use this template** → **Create a new repository**. Ou pela linha de comando:

```bash
gh repo create meu-projeto --template LuizH12380/sdd-starter-kit --private --clone
cd meu-projeto
npm ci
npm run check
```

### O que trocar primeiro

1. **Nome e metadados**: `name`, `description` e `author` no `package.json`; título e badges deste README; titular no `LICENSE`.
2. **Contexto do OpenSpec**: o bloco `context:` de [`openspec/config.yaml`](openspec/config.yaml) com a stack e as convenções do seu projeto.
3. **ADR 0001**: reescreva [`docs/adr/0001-escolha-de-stack.md`](docs/adr/0001-escolha-de-stack.md) com a sua stack (e atualize a linha no índice).
4. **Exemplo**: apague `src/slugify.ts`, `tests/slugify.test.ts`, `openspec/specs/example-slugify/` e a change arquivada `openspec/changes/archive/*-add-example-slugify/`.
5. **Outra linguagem?** Troque os passos de typecheck e testes no [workflow de CI](.github/workflows/ci.yml); a validação do OpenSpec, de ADRs e de Markdown continua igual.
6. **AGENTS.md**: ajuste comandos e convenções para o seu projeto.

## Instalar, rodar e testar

Requisitos: Node 22+ e npm. O CLI do OpenSpec é opcional localmente (o CI instala).

```bash
npm ci
npm test               # testes (vitest)
npm run lint           # typecheck + markdownlint + check:adr
npm i -g @fission-ai/openspec@2.2.0
npm run check          # lint + testes + openspec validate --all --strict
```

## Exemplo de uso

O módulo de exemplo gera slugs para URLs, conforme a spec [`example-slugify`](openspec/specs/example-slugify/spec.md):

```ts
import { slugify } from "./src/slugify.js";

slugify("Olá, Mundo!");                                  // "ola-mundo"
slugify("Ação, Reação e Pão de Açúcar");                 // "acao-reacao-e-pao-de-acucar"
slugify("Spec Driven Development", { maxLength: 10 });   // "spec-drive"
slugify("texto", { maxLength: 0 });                      // lança RangeError
```

O verificador de ADRs roda direto no terminal:

```console
$ npm run check:adr
check-adr: ADRs em docs/adr estão completos e indexados.

$ node scripts/check-adr.mjs docs/adr   # depois de criar 0002 sem colocar no índice
check-adr: 1 problema(s) em docs/adr:
  - 0002-banco-de-dados.md: não está listado em README.md
```

## Fluxo de trabalho

```text
propor change ──► revisar spec ──► TDD (teste vermelho → código → verde) ──► merge ──► arquivar change
                                                     │
                                                     └─► decisão arquitetural? ──► ADR em docs/adr/
```

Detalhes em [CONTRIBUTING.md](CONTRIBUTING.md).

## Estrutura de pastas

```text
.
├── .github/
│   ├── ISSUE_TEMPLATE/          # proposta de change, bug, decisão arquitetural
│   ├── pull_request_template.md # checklist de spec, ADR e testes
│   └── workflows/ci.yml
├── docs/adr/                    # ADRs (MADR), template e índice
├── openspec/
│   ├── config.yaml              # contexto do projeto para o OpenSpec
│   ├── changes/                 # changes ativas e archive/
│   └── specs/                   # specs vivas (estado atual do sistema)
├── scripts/check-adr.mjs        # validador de ADRs
├── src/slugify.ts               # módulo de exemplo
├── tests/                       # testes vitest (um por cenário da spec)
├── AGENTS.md
├── CONTRIBUTING.md
└── package.json
```

## Roadmap

- [ ] Workflow opcional que comenta no PR quando há change sem spec delta.
- [ ] Gerar o índice de ADRs automaticamente (`npm run adr:index`).
- [ ] Variante do template para Python (uv + pytest).
- [ ] ESLint, se um ADR justificar a dependência extra.

## Licença

[MIT](LICENSE) © 2026 Luiz Henrique de Jesus
