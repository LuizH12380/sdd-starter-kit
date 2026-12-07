#!/usr/bin/env bash
# Valida o próprio template: copia os arquivos versionados para uma pasta temporária,
# simula um projeto novo criado com "Use this template" e roda a verificação completa nele.
#
# Uso: scripts/smoke-template.sh [com-exemplo|sem-exemplo]
#   com-exemplo  mantém o módulo slugify (projeto recém-criado, sem alterações)
#   sem-exemplo  remove o exemplo seguindo "O que trocar primeiro" do README
# Requer: Node 22+, npm e o CLI do OpenSpec no PATH. KEEP=1 mantém a pasta temporária.
set -euo pipefail

variant="${1:-com-exemplo}"
case "$variant" in
  com-exemplo | sem-exemplo) ;;
  *) echo "variante inválida: $variant (use com-exemplo ou sem-exemplo)" >&2; exit 2 ;;
esac

root="$(git -C "$(dirname "$0")" rev-parse --show-toplevel)"
work="$(mktemp -d "${RUNNER_TEMP:-${TMPDIR:-/tmp}}/sdd-template-XXXXXX")"
project="$work/meu-projeto"
if [[ "${KEEP:-0}" != "1" ]]; then trap 'rm -rf "$work"' EXIT; fi

step() { printf '\n==> %s\n' "$*"; }

step "Copiando arquivos versionados de $root para $project"
mkdir -p "$project"
# Arquivos rastreados + novos não ignorados, como ficariam num repositório criado pelo template.
(cd "$root" && git ls-files -z --cached --others --exclude-standard \
  | while IFS= read -r -d '' f; do [[ -e "$f" ]] && printf '%s\0' "$f"; done \
  | tar --null -T - -cf -) | tar -xf - -C "$project"
cd "$project"
git init -q -b main

step "Personalizando metadados (variante: $variant)"
npm pkg set name=meu-projeto version=0.0.0 description="Projeto gerado a partir do sdd-starter-kit"
if [[ "$variant" == "sem-exemplo" ]]; then
  rm -f src/slugify.ts tests/slugify.test.ts
  rm -rf openspec/specs/example-slugify openspec/changes/archive/*-add-example-slugify
fi

step "Instalando dependências"
npm ci --no-audit --no-fund

step "Criando um ADR com npm run new:adr"
npm run --silent new:adr -- "Banco de dados do projeto"
compgen -G "docs/adr/[0-9][0-9][0-9][0-9]-banco-de-dados-do-projeto.md" >/dev/null

step "Rodando a verificação completa (lint + testes + openspec validate)"
npm run check

step "Template OK ($variant)"
