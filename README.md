# sdd-starter-kit

[![CI](https://github.com/LuizH12380/sdd-starter-kit/actions/workflows/ci.yml/badge.svg)](https://github.com/LuizH12380/sdd-starter-kit/actions/workflows/ci.yml)
[![Template](https://github.com/LuizH12380/sdd-starter-kit/actions/workflows/template.yml/badge.svg)](https://github.com/LuizH12380/sdd-starter-kit/actions/workflows/template.yml)
[![Spec reminder](https://github.com/LuizH12380/sdd-starter-kit/actions/workflows/spec-reminder.yml/badge.svg)](https://github.com/LuizH12380/sdd-starter-kit/actions/workflows/spec-reminder.yml)
[![Release](https://img.shields.io/github/v/release/LuizH12380/sdd-starter-kit?label=release)](https://github.com/LuizH12380/sdd-starter-kit/releases)
[![Licença: MIT](https://img.shields.io/badge/licen%C3%A7a-MIT-blue.svg)](LICENSE)
[![Node 22+](https://img.shields.io/badge/node-%E2%89%A522-339933?logo=nodedotjs&logoColor=white)](package.json)
[![TypeScript strict](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)](tsconfig.json)
[![OpenSpec 2.2.0](https://img.shields.io/badge/OpenSpec-2.2.0-6f42c1)](openspec/)
[![Dev Container](https://img.shields.io/badge/Dev%20Container-pronto-0078D4?logo=visualstudiocode&logoColor=white)](.devcontainer/devcontainer.json)

Template de repositório pronto para **Spec-Driven Development**: OpenSpec configurado, ADRs no formato MADR, testes, CI que valida specs e documentação, e templates de PR e issue que lembram de spec, ADR e testes.

## Destaques

- **Spec antes do código**: OpenSpec configurado em português, com três capabilities vivas (`example-slugify`, `adr-generator` e `spec-delta-reminder`) e as changes que as criaram arquivadas.
- **ADR em um comando**: `npm run new:adr -- "Título"` cria o próximo ADR numerado e atualiza o índice; com `--supersedes NNNN`, marca o ADR antigo como substituído (link nos dois sentidos e índice atualizado). `npm run check:adr` barra ADR incompleto ou fora do índice.
- **Lembrete de spec no PR**: o workflow opcional [Spec reminder](.github/workflows/spec-reminder.yml) comenta no PR quando há código alterado sem spec delta do OpenSpec, sem bloquear o merge.
- **O template se testa sozinho**: o workflow [Template](.github/workflows/template.yml) gera um projeto novo numa pasta temporária (com e sem o exemplo) e roda lint, testes e `openspec validate` nele.
- **Zero dependências de runtime**, TDD em todos os scripts (vitest), CI com markdownlint e checagem de links, devcontainer pronto para Codespaces.

## O que é

Um ponto de partida para projetos em que **a especificação vem antes do código** e as decisões ficam versionadas junto dele. Já vem com:

- [`openspec/`](openspec/): OpenSpec inicializado em português, com `context` preenchido e uma spec viva de exemplo ([`example-slugify`](openspec/specs/example-slugify/spec.md)) e a change que a originou arquivada em [`openspec/changes/archive/`](openspec/changes/archive/).
- [`docs/adr/`](docs/adr/): [template MADR](docs/adr/template.md), [índice](docs/adr/README.md) e o [ADR 0001](docs/adr/0001-escolha-de-stack.md) com a escolha de stack do próprio kit.
- `src/` e `tests/`: um módulo de exemplo (`slugify`) em TypeScript, feito com TDD a partir dos cenários da spec.
- [`scripts/new-adr.mjs`](scripts/new-adr.mjs): `npm run new:adr -- "Título"` cria o próximo ADR a partir do template e acrescenta a linha no índice; `--supersedes NNNN` marca o ADR NNNN como substituído (spec [`adr-generator`](openspec/specs/adr-generator/spec.md)).
- [`scripts/check-spec-delta.mjs`](scripts/check-spec-delta.mjs) e o workflow opcional [Spec reminder](.github/workflows/spec-reminder.yml): comentam no PR quando `src/` ou `scripts/` mudam sem spec delta (spec [`spec-delta-reminder`](openspec/specs/spec-delta-reminder/spec.md), [ADR 0003](docs/adr/0003-lembrete-de-spec-delta-como-comentario-nao-bloqueante.md)).
- [`scripts/check-adr.mjs`](scripts/check-adr.mjs): valida que todo ADR tem as seções obrigatórias, Status, Data e está no índice.
- [CI](.github/workflows/ci.yml): typecheck, markdownlint, ADRs, testes, `openspec validate --all --strict` e checagem de links locais.
- [Validação do template](.github/workflows/template.yml): [`scripts/smoke-template.sh`](scripts/smoke-template.sh) gera um projeto a partir do template e roda a verificação completa nele.
- [`.devcontainer/`](.devcontainer/devcontainer.json): Node 22 e CLI do OpenSpec prontos no VS Code ou no Codespaces.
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
7. **Lembrete de spec no PR** (opcional): ajuste `CODE_PREFIXES` em [`spec-reminder.yml`](.github/workflows/spec-reminder.yml) se o código não fica em `src/` e `scripts/`; para desligar, crie a variável de repositório `SPEC_REMINDER=off` ou apague o arquivo.

## Instalar, rodar e testar

Requisitos: Node 22+ e npm. O CLI do OpenSpec é opcional localmente (o CI instala). Com o [devcontainer](.devcontainer/devcontainer.json) (VS Code ou Codespaces), tudo já vem instalado.

```bash
npm ci
npm test               # testes (vitest)
npm run lint           # typecheck + markdownlint + check:adr
npm i -g @fission-ai/openspec@2.2.0
npm run check          # lint + testes + openspec validate --all --strict
scripts/smoke-template.sh sem-exemplo   # gera um projeto a partir do template e roda o check nele
```

## Exemplo de uso

### Criar um ADR

Saída real da criação do [ADR 0002](docs/adr/0002-gerador-de-adrs-sem-dependencias.md) deste repositório:

```console
$ npm run new:adr -- "Gerador de ADRs sem dependências" --date 2026-12-07

> sdd-starter-kit@0.1.0 new:adr
> node scripts/new-adr.mjs Gerador de ADRs sem dependências --date 2026-12-07

new-adr: criado docs/adr/0002-gerador-de-adrs-sem-dependencias.md
new-adr: índice docs/adr/README.md atualizado; preencha Contexto, Decisão, Alternativas e Consequências.

$ git diff docs/adr/README.md
 | [0001](0001-escolha-de-stack.md) | Escolha de stack do starter kit | Aceito | 2026-12-04 |
+| [0002](0002-gerador-de-adrs-sem-dependencias.md) | Gerador de ADRs sem dependências | Proposto | 2026-12-07 |
```

Sem `--date`, usa a data de hoje. O ADR nasce com Status `Proposto` e já passa no `npm run check:adr`; falta só preencher as seções.

### Substituir um ADR

Quando uma decisão muda, o ADR antigo não é apagado: o novo aponta para ele e ele aponta para o novo. Saída real numa cópia deste repositório:

```console
$ npm run new:adr -- --supersedes 0001 "Stack com Bun" --date 2026-12-09

> sdd-starter-kit@0.2.0 new:adr
> node scripts/new-adr.mjs --supersedes 0001 Stack com Bun --date 2026-12-09

new-adr: criado docs/adr/0004-stack-com-bun.md
new-adr: docs/adr/0001-escolha-de-stack.md marcado como substituído por 0004-stack-com-bun.md
new-adr: índice docs/adr/README.md atualizado; preencha Contexto, Decisão, Alternativas e Consequências.

$ git diff docs/adr/
--- a/docs/adr/0001-escolha-de-stack.md
-- Status: Aceito
+- Status: Substituído por [0004](0004-stack-com-bun.md)
--- a/docs/adr/README.md
-| [0001](0001-escolha-de-stack.md) | Escolha de stack do starter kit | Aceito | 2026-12-04 |
+| [0001](0001-escolha-de-stack.md) | Escolha de stack do starter kit | Substituído por [0004](0004-stack-com-bun.md) | 2026-12-04 |
+| [0004](0004-stack-com-bun.md) | Stack com Bun | Proposto | 2026-12-09 |

$ grep -A1 '^- Data' docs/adr/0004-stack-com-bun.md
- Data: 2026-12-09
- Substitui: [0001](0001-escolha-de-stack.md)
```

Se o ADR não existe, já foi substituído ou não está no índice, o comando falha sem alterar nenhum arquivo.

### Lembrete de spec delta no PR

Quando um PR altera `src/` ou `scripts/` sem nenhum `openspec/changes/<id>/specs/<capability>/spec.md`, o workflow [Spec reminder](.github/workflows/spec-reminder.yml) publica um único comentário (atualizado a cada push e apagado quando o spec delta chega ou o PR recebe o rótulo `sem-spec`). O mesmo teste roda localmente:

```console
$ git diff --name-only main... | node scripts/check-spec-delta.mjs
<!-- sdd-spec-reminder -->
### Lembrete: mudança de código sem spec delta

Este PR altera código, mas não traz nenhum spec delta do OpenSpec (`openspec/changes/<id>/specs/<capability>/spec.md`):

- `src/slugify.ts`
...
```

Sem saída significa que não há o que lembrar. O lembrete nunca falha o PR.

### Módulo de exemplo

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

$ node scripts/check-adr.mjs docs/adr   # depois de copiar o template à mão para 0003 e esquecer o índice
check-adr: 1 problema(s) em docs/adr:
  - 0003-banco-de-dados.md: não está listado em README.md
```

## Fluxo de trabalho

```text
propor change ──► revisar spec ──► TDD (teste vermelho → código → verde) ──► merge ──► arquivar change
                                                     │
                                                     └─► decisão arquitetural? ──► npm run new:adr [--supersedes NNNN]
```

## Arquitetura

```mermaid
flowchart LR
    subgraph Repo["Repositório (template)"]
        CH["openspec/changes/&lt;id&gt;<br/>proposal, design, tasks, spec delta"]
        SP["openspec/specs/<br/>specs vivas"]
        T["tests/*.test.ts"]
        C["src/ e scripts/"]
        ADR["docs/adr/<br/>template, índice, NNNN-*.md"]
    end

    CH -- "openspec archive" --> SP
    CH -- "cenários viram testes" --> T
    T -- "TDD" --> C
    NEW["npm run new:adr<br/>[--supersedes NNNN]"] -- "cria NNNN + linha no índice<br/>marca o antigo como substituído" --> ADR

    subgraph CI["GitHub Actions"]
        CI1["ci.yml<br/>typecheck, markdownlint, check:adr,<br/>vitest, openspec validate, links"]
        CI2["template.yml<br/>smoke-template.sh: projeto gerado<br/>com e sem exemplo"]
        CI3["spec-reminder.yml (opcional)<br/>check-spec-delta.mjs: comenta no PR<br/>se há código sem spec delta"]
    end

    Repo --> CI1
    Repo -- "git ls-files → pasta temporária" --> CI2
    PR["Pull request"] -- "arquivos alterados" --> CI3
```

Detalhes em [CONTRIBUTING.md](CONTRIBUTING.md).

## Estrutura de pastas

```text
.
├── .github/
│   ├── ISSUE_TEMPLATE/          # proposta de change, bug, decisão arquitetural
│   ├── pull_request_template.md # checklist de spec, ADR e testes
│   ├── dependabot.yml
│   └── workflows/               # ci.yml, template.yml e spec-reminder.yml (opcional)
├── .devcontainer/               # Node 22 + OpenSpec
├── docs/adr/                    # ADRs (MADR), template e índice
├── openspec/
│   ├── config.yaml              # contexto do projeto para o OpenSpec
│   ├── changes/                 # changes ativas e archive/
│   └── specs/                   # specs vivas (estado atual do sistema)
├── scripts/
│   ├── check-adr.mjs            # validador de ADRs
│   ├── check-spec-delta.mjs     # detecta código sem spec delta (usado pelo spec-reminder)
│   ├── new-adr.mjs              # gerador do próximo ADR
│   └── smoke-template.sh        # gera e verifica um projeto a partir do template
├── src/slugify.ts               # módulo de exemplo
├── tests/                       # testes vitest (um por cenário da spec)
├── AGENTS.md
├── CHANGELOG.md
├── CONTRIBUTING.md
├── SECURITY.md
└── package.json
```

## Roadmap

- [x] Criar ADR numerado e atualizar o índice com um comando (`npm run new:adr`, v0.2.0).
- [x] CI que valida o próprio template gerando um projeto de exemplo (v0.2.0).
- [x] Devcontainer com Node 22 e OpenSpec (v0.2.0).
- [x] `npm run new:adr -- --supersedes NNNN`: marcar o ADR antigo como substituído automaticamente (v0.3.0).
- [x] Workflow opcional que comenta no PR quando há mudança de código sem spec delta (v0.3.0).
- [ ] Variante do template para Python (uv + pytest).
- [ ] ESLint, se um ADR justificar a dependência extra.

## Licença

[MIT](LICENSE) © 2026 Luiz Henrique de Jesus
