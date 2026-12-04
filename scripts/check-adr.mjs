#!/usr/bin/env node
// Valida os ADRs de docs/adr: seções obrigatórias, Status/Data, numeração e presença no índice.
// Uso: node scripts/check-adr.mjs [diretorio]   (padrão: docs/adr)
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

/** Seções que todo ADR precisa ter (cabeçalhos de nível 2). */
export const REQUIRED_SECTIONS = ["Contexto", "Decisão", "Alternativas consideradas", "Consequências"];

const INDEX_FILE = "README.md";
const IGNORED_FILES = new Set([INDEX_FILE, "template.md"]);
const ADR_NAME = /^(\d{4})-[a-z0-9]+(?:-[a-z0-9]+)*\.md$/;
const INDEX_LINK = /\]\((?:\.\/)?(\d{4}-[^)\s#]+\.md)(?:#[^)]*)?\)/g;

/**
 * Verifica um diretório de ADRs.
 * @param {string} dir caminho do diretório
 * @returns {string[]} lista de erros (vazia quando está tudo certo)
 */
export function checkAdrs(dir) {
  /** @type {string[]} */
  const errors = [];
  const files = readdirSync(dir)
    .filter((f) => f.endsWith(".md") && !IGNORED_FILES.has(f))
    .sort();

  /** @type {Map<string, string>} */
  const seenNumbers = new Map();
  /** @type {string[]} */
  const adrs = [];

  for (const file of files) {
    const match = ADR_NAME.exec(file);
    if (!match) {
      errors.push(`${file}: nome fora do padrão NNNN-titulo-em-kebab-case.md`);
      continue;
    }
    const num = /** @type {string} */ (match[1]);
    const previous = seenNumbers.get(num);
    if (previous) {
      errors.push(`${file}: número ${num} repetido em ${previous}`);
    } else {
      seenNumbers.set(num, file);
    }
    adrs.push(file);
    errors.push(...checkAdrContent(file, num, readFileSync(join(dir, file), "utf8")));
  }

  if (adrs.length === 0 && errors.length === 0) {
    errors.push("nenhum ADR encontrado (esperado ao menos 0001-*.md)");
    return errors;
  }

  const indexPath = join(dir, INDEX_FILE);
  if (!existsSync(indexPath)) {
    errors.push(`${INDEX_FILE}: índice de ADRs não encontrado`);
    return errors;
  }

  const linked = new Set([...readFileSync(indexPath, "utf8").matchAll(INDEX_LINK)].map((m) => m[1]));
  for (const file of adrs) {
    if (!linked.has(file)) errors.push(`${file}: não está listado em ${INDEX_FILE}`);
  }
  for (const target of [...linked].sort()) {
    if (target && !existsSync(join(dir, target))) {
      errors.push(`${INDEX_FILE}: link para ADR inexistente: ${target}`);
    }
  }

  return errors;
}

/**
 * @param {string} file
 * @param {string} num
 * @param {string} text
 * @returns {string[]}
 */
function checkAdrContent(file, num, text) {
  /** @type {string[]} */
  const errors = [];
  const lines = text.split(/\r?\n/);
  const title = lines.find((l) => l.startsWith("# "));
  if (!title?.startsWith(`# ${num}. `)) errors.push(`${file}: título deve começar com "# ${num}. "`);
  if (!lines.some((l) => /^- Status: \S/.test(l))) errors.push(`${file}: linha "- Status: ..." ausente`);
  if (!lines.some((l) => /^- Data: \d{4}-\d{2}-\d{2}\s*$/.test(l))) {
    errors.push(`${file}: linha "- Data: AAAA-MM-DD" ausente ou inválida`);
  }
  for (const section of REQUIRED_SECTIONS) {
    if (!lines.some((l) => l.trim() === `## ${section}`)) {
      errors.push(`${file}: seção obrigatória ausente: "## ${section}"`);
    }
  }
  return errors;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const dir = process.argv[2] ?? "docs/adr";
  const errors = checkAdrs(dir);
  if (errors.length > 0) {
    console.error(`check-adr: ${errors.length} problema(s) em ${dir}:`);
    for (const e of errors) console.error(`  - ${e}`);
    process.exit(1);
  }
  console.log(`check-adr: ADRs em ${dir} estão completos e indexados.`);
}
