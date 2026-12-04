# 0001. Escolha de stack do starter kit

- Status: Aceito
- Data: 2026-12-04
- Decisores: Luiz Henrique de Jesus

## Contexto

O `sdd-starter-kit` é um template de repositório para Spec-Driven Development. Ele precisa de um exemplo de código pequeno o bastante para ser apagado sem dor, mas real o bastante para demonstrar o fluxo inteiro: change do OpenSpec, testes escritos antes do código, CI validando specs, ADRs e Markdown. A stack também precisa rodar igual na máquina do desenvolvedor e no GitHub Actions, sem serviços externos.

## Decisão

- **Linguagem e runtime**: TypeScript em modo `strict`, ESM, sobre Node 22 (LTS).
- **Testes**: vitest, que executa TypeScript sem etapa de build e tem API compatível com Jest.
- **Specs**: OpenSpec (`@fission-ai/openspec` 2.2.0), com `openspec validate --all --strict` no CI.
- **Decisões**: ADRs no formato MADR em `docs/adr/`, com índice obrigatório validado por `scripts/check-adr.mjs`.
- **Documentação**: Markdown versionado junto do código (Docs as Code), verificado com markdownlint-cli2 e checagem offline de links (lychee).
- **Exemplo**: um módulo `slugify` sem dependências de runtime, especificado na capability `example-slugify`.
- **CI**: GitHub Actions com um job único (`npm run lint`, `npm test`, validação do OpenSpec e links).

## Alternativas consideradas

- **Python + pytest**: ótimo para scripts, mas o OpenSpec já exige Node; usar Python obrigaria a manter dois toolchains no template.
- **JavaScript puro**: menos configuração, porém perde a checagem de tipos, que reforça o contrato descrito na spec.
- **Jest**: maduro, mas precisa de transformador para TypeScript/ESM; o vitest funciona sem configuração extra.
- **ESLint**: deixado de fora no início para manter o kit enxuto; `tsc --noEmit` em modo estrito cobre a maior parte dos erros. Pode ser adicionado por um novo ADR.
- **Decisões só em issues/wiki**: ficam fora do repositório e se perdem do histórico do código; ADR versionado foi preferido.

## Consequências

- Positivas: um único toolchain (Node) para código, specs e documentação; quem usar o template troca o módulo de exemplo sem mexer no fluxo.
- Positivas: o CI barra spec inválida, ADR sem seções obrigatórias ou fora do índice e Markdown malformado.
- Negativas: projetos em outra linguagem precisam trocar a parte de código e testes (ver "O que trocar primeiro" no README).
- Neutras: as versões de ferramentas ficam fixadas no `package.json` e no workflow; atualizá-las é uma tarefa explícita.

## Referências

- Change arquivada `add-example-slugify` em `openspec/changes/archive/`.
- Spec viva em [`openspec/specs/example-slugify/spec.md`](../../openspec/specs/example-slugify/spec.md).
