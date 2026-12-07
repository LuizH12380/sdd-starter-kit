#!/usr/bin/env node
// Cria o próximo ADR numerado a partir de docs/adr/template.md e acrescenta a linha no índice.
// Uso: npm run new:adr -- "Título" [--date AAAA-MM-DD] [--dir docs/adr]
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { fileURLToPath } from "node:url";

const TEMPLATE_FILE = "template.md";
const INDEX_FILE = "README.md";
const ADR_NAME = /^(\d{4})-.+\.md$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const USAGE = 'Uso: npm run new:adr -- "Título" [--date AAAA-MM-DD] [--dir docs/adr]';

/**
 * @typedef {object} CreateAdrOptions
 * @property {string} dir diretório dos ADRs (contém template.md e README.md)
 * @property {string} title título do ADR, em texto livre
 * @property {string} [date] data AAAA-MM-DD (padrão: hoje, no fuso local)
 */

/**
 * @typedef {object} CreatedAdr
 * @property {string} number número com quatro dígitos
 * @property {string} file nome do arquivo criado
 * @property {string} path caminho completo do arquivo criado
 * @property {string} date data gravada no ADR
 */

/**
 * Cria o próximo ADR e atualiza o índice. Valida tudo antes de escrever qualquer arquivo.
 * @param {CreateAdrOptions} options
 * @returns {CreatedAdr}
 */
export function createAdr({ dir, title, date = today() }) {
  const cleanTitle = title.trim();
  const slug = toSlug(cleanTitle);
  if (!slug) throw new Error(`título inválido: ${JSON.stringify(title)} (precisa ter letras ou dígitos)`);
  if (!DATE.test(date)) throw new Error(`data inválida: ${JSON.stringify(date)} (use AAAA-MM-DD)`);

  const templatePath = join(dir, TEMPLATE_FILE);
  if (!existsSync(templatePath)) throw new Error(`${TEMPLATE_FILE} não encontrado em ${dir}`);
  const indexPath = join(dir, INDEX_FILE);
  if (!existsSync(indexPath)) throw new Error(`índice ${INDEX_FILE} não encontrado em ${dir}`);

  const number = String(nextNumber(readdirSync(dir))).padStart(4, "0");
  const file = `${number}-${slug}.md`;
  const content = fillTemplate(readFileSync(templatePath, "utf8"), number, cleanTitle, date);
  const index = addIndexRow(
    readFileSync(indexPath, "utf8"),
    `| [${number}](${file}) | ${cleanTitle.replaceAll("|", "\\|")} | Proposto | ${date} |`,
  );

  const path = join(dir, file);
  writeFileSync(path, content, { flag: "wx" });
  writeFileSync(indexPath, index);
  return { number, file, path, date };
}

/**
 * Maior número de ADR existente + 1 (buracos não são reaproveitados).
 * @param {string[]} files
 */
function nextNumber(files) {
  let max = 0;
  for (const f of files) {
    const m = ADR_NAME.exec(f);
    if (m) max = Math.max(max, Number(m[1]));
  }
  if (max >= 9999) throw new Error("limite de 9999 ADRs atingido");
  return max + 1;
}

/**
 * Slug ASCII em kebab-case. Implementação própria para não depender de src/ (o exemplo pode ser apagado).
 * @param {string} text
 */
function toSlug(text) {
  return text
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * @param {string} template
 * @param {string} number
 * @param {string} title
 * @param {string} date
 */
function fillTemplate(template, number, title, date) {
  if (!/^# .*$/m.test(template)) throw new Error(`${TEMPLATE_FILE}: linha de título "# ..." ausente`);
  if (!/^- Data: .*$/m.test(template)) throw new Error(`${TEMPLATE_FILE}: linha "- Data: ..." ausente`);
  return template.replace(/^# .*$/m, () => `# ${number}. ${title}`).replace(/^- Data: .*$/m, `- Data: ${date}`);
}

/**
 * Insere a linha após a última linha de ADR da tabela ou, se não houver, após o separador "| --- |".
 * @param {string} index
 * @param {string} newRow
 */
function addIndexRow(index, newRow) {
  const lines = index.split("\n");
  let at = -1;
  lines.forEach((line, i) => {
    if (line.startsWith("| [")) at = i;
  });
  if (at === -1) at = lines.findIndex((line) => /^\|\s*:?-{3,}/.test(line));
  if (at === -1) throw new Error(`${INDEX_FILE}: tabela do índice não encontrada (esperado "| --- |")`);
  lines.splice(at + 1, 0, newRow);
  return lines.join("\n");
}

function today() {
  const d = new Date();
  const pad = (/** @type {number} */ n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const { values, positionals } = parseArgs({
      allowPositionals: true,
      options: { dir: { type: "string", default: "docs/adr" }, date: { type: "string" } },
    });
    const title = positionals.join(" ");
    if (!title.trim()) {
      console.error(USAGE);
      process.exit(2);
    }
    const created = createAdr({ dir: values.dir, title, ...(values.date ? { date: values.date } : {}) });
    console.log(`new-adr: criado ${created.path}`);
    console.log(`new-adr: índice ${join(values.dir, INDEX_FILE)} atualizado; preencha Contexto, Decisão, Alternativas e Consequências.`);
  } catch (error) {
    console.error(`new-adr: ${error instanceof Error ? error.message : String(error)}`);
    console.error(USAGE);
    process.exit(1);
  }
}
