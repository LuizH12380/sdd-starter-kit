#!/usr/bin/env node
// Decide se um PR altera código sem trazer spec delta do OpenSpec e gera o comentário de lembrete.
// Lê os arquivos alterados da entrada padrão (um por linha) e imprime o comentário só quando falta spec delta.
// Uso: git diff --name-only origin/main...HEAD | node scripts/check-spec-delta.mjs [--code src/,scripts/]
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { parseArgs } from "node:util";
import { fileURLToPath } from "node:url";

/** Marcador que identifica o comentário do lembrete no PR. */
export const MARKER = "<!-- sdd-spec-reminder -->";

const DEFAULT_CODE_PREFIXES = ["src/", "scripts/"];
const SPEC_DELTA = /^openspec\/changes\/(?:archive\/)?[^/]+\/specs\/[^/]+\/spec\.md$/;

/**
 * @typedef {object} ChangeAnalysis
 * @property {string[]} code arquivos de código alterados
 * @property {string[]} specDeltas spec deltas alterados
 * @property {boolean} needsReminder há código e nenhum spec delta
 */

/**
 * Classifica os arquivos alterados de um PR.
 * @param {string[]} files caminhos relativos à raiz do repositório
 * @param {{ codePrefixes?: string[] }} [options]
 * @returns {ChangeAnalysis}
 */
export function analyzeChanges(files, { codePrefixes = DEFAULT_CODE_PREFIXES } = {}) {
  const code = files.filter((f) => codePrefixes.some((p) => f.startsWith(p)) && !/\.md$/i.test(f));
  const specDeltas = files.filter((f) => SPEC_DELTA.test(f));
  return { code, specDeltas, needsReminder: code.length > 0 && specDeltas.length === 0 };
}

/**
 * Texto do comentário de lembrete, em Markdown, começando pelo marcador.
 * @param {ChangeAnalysis} analysis
 */
export function reminderComment(analysis) {
  const MAX_FILES = 20;
  const listed = analysis.code.slice(0, MAX_FILES).map((f) => `- \`${f}\``);
  if (analysis.code.length > MAX_FILES) listed.push(`- … e mais ${analysis.code.length - MAX_FILES} arquivo(s)`);
  return [
    MARKER,
    "### Lembrete: mudança de código sem spec delta",
    "",
    "Este PR altera código, mas não traz nenhum spec delta do OpenSpec (`openspec/changes/<id>/specs/<capability>/spec.md`):",
    "",
    ...listed,
    "",
    "Se o comportamento muda, crie a change antes do código (passo a passo no `CONTRIBUTING.md`):",
    "",
    "```bash",
    "openspec new change add-minha-feature",
    "openspec validate add-minha-feature --strict",
    "```",
    "",
    "Se não há mudança de comportamento (refatoração, dependências, correção de texto), adicione o rótulo `sem-spec` e este comentário some.",
    "",
  ].join("\n");
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { values } = parseArgs({ options: { code: { type: "string" } } });
  const codePrefixes = values.code
    ?.split(",")
    .map((p) => p.trim())
    .filter(Boolean);
  const files = readFileSync(0, "utf8")
    .split(/\r?\n/)
    .map((f) => f.trim())
    .filter(Boolean);
  const analysis = analyzeChanges(files, codePrefixes ? { codePrefixes } : {});
  if (analysis.needsReminder) process.stdout.write(reminderComment(analysis));
}
