#!/usr/bin/env node
// Cria o próximo ADR numerado a partir de docs/adr/template.md e acrescenta a linha no índice.
// Com --supersedes NNNN, marca o ADR NNNN como substituído pelo novo (no ADR antigo, no novo e no índice).
// Uso: npm run new:adr -- "Título" [--supersedes NNNN] [--date AAAA-MM-DD] [--dir docs/adr]
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { fileURLToPath } from "node:url";

const TEMPLATE_FILE = "template.md";
const INDEX_FILE = "README.md";
const ADR_NAME = /^(\d{4})-.+\.md$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const SUPERSEDES = /^\d{1,4}$/;
const USAGE = 'Uso: npm run new:adr -- "Título" [--supersedes NNNN] [--date AAAA-MM-DD] [--dir docs/adr]';

/**
 * @typedef {object} CreateAdrOptions
 * @property {string} dir diretório dos ADRs (contém template.md e README.md)
 * @property {string} title título do ADR, em texto livre
 * @property {string} [date] data AAAA-MM-DD (padrão: hoje, no fuso local)
 * @property {string} [supersedes] número do ADR substituído pelo novo (ex.: "0001" ou "1")
 */

/**
 * @typedef {object} CreatedAdr
 * @property {string} number número com quatro dígitos
 * @property {string} file nome do arquivo criado
 * @property {string} path caminho completo do arquivo criado
 * @property {string} date data gravada no ADR
 * @property {string} [supersedes] arquivo do ADR marcado como substituído, quando houver
 */

/**
 * Cria o próximo ADR e atualiza o índice. Valida tudo antes de escrever qualquer arquivo.
 * @param {CreateAdrOptions} options
 * @returns {CreatedAdr}
 */
export function createAdr({ dir, title, date = today(), supersedes }) {
  const cleanTitle = title.trim();
  const slug = toSlug(cleanTitle);
  if (!slug) throw new Error(`título inválido: ${JSON.stringify(title)} (precisa ter letras ou dígitos)`);
  if (!DATE.test(date)) throw new Error(`data inválida: ${JSON.stringify(date)} (use AAAA-MM-DD)`);
  if (supersedes !== undefined && !SUPERSEDES.test(supersedes)) {
    throw new Error(`--supersedes inválido: ${JSON.stringify(supersedes)} (use o número do ADR, NNNN)`);
  }

  const templatePath = join(dir, TEMPLATE_FILE);
  if (!existsSync(templatePath)) throw new Error(`${TEMPLATE_FILE} não encontrado em ${dir}`);
  const indexPath = join(dir, INDEX_FILE);
  if (!existsSync(indexPath)) throw new Error(`índice ${INDEX_FILE} não encontrado em ${dir}`);

  const files = readdirSync(dir);
  const number = String(nextNumber(files)).padStart(4, "0");
  const file = `${number}-${slug}.md`;
  let content = fillTemplate(readFileSync(templatePath, "utf8"), number, cleanTitle, date);
  let index = addIndexRow(
    readFileSync(indexPath, "utf8"),
    `| [${number}](${file}) | ${cleanTitle.replaceAll("|", "\\|")} | Proposto | ${date} |`,
  );

  /** @type {{ file: string, content: string } | undefined} */
  let old;
  if (supersedes !== undefined) {
    const oldNumber = supersedes.padStart(4, "0");
    const oldFile = files.find((f) => ADR_NAME.exec(f)?.[1] === oldNumber);
    if (!oldFile) throw new Error(`ADR ${oldNumber} não encontrado em ${dir}`);
    const newLink = `[${number}](${file})`;
    old = { file: oldFile, content: markSuperseded(readFileSync(join(dir, oldFile), "utf8"), oldFile, newLink) };
    content = content.replace(/^(- Data: .*)$/m, `$1\n- Substitui: [${oldNumber}](${oldFile})`);
    index = setIndexStatus(index, oldNumber, `Substituído por ${newLink}`);
  }

  const path = join(dir, file);
  writeFileSync(path, content, { flag: "wx" });
  if (old) writeFileSync(join(dir, old.file), old.content);
  writeFileSync(indexPath, index);
  return { number, file, path, date, ...(old ? { supersedes: old.file } : {}) };
}

/**
 * Troca a linha "- Status: ..." do ADR antigo por "- Status: Substituído por <link>".
 * @param {string} text conteúdo do ADR antigo
 * @param {string} file nome do arquivo (para mensagens de erro)
 * @param {string} newLink link Markdown para o ADR novo
 */
function markSuperseded(text, file, newLink) {
  const status = /^- Status: *(.*)$/m.exec(text);
  if (!status) throw new Error(`${file}: linha "- Status: ..." ausente`);
  if (/^Substitu[ií]do/i.test(status[1] ?? "")) throw new Error(`${file}: ADR já foi substituído (${status[1]})`);
  return text.replace(status[0], () => `- Status: Substituído por ${newLink}`);
}

/**
 * Troca a célula Status (penúltima coluna) da linha do ADR no índice.
 * @param {string} index
 * @param {string} number
 * @param {string} status
 */
function setIndexStatus(index, number, status) {
  const lines = index.split("\n");
  const i = lines.findIndex((line) => line.startsWith(`| [${number}](`));
  const cells = i === -1 ? null : /^(.*\|\s*)[^|]*?(\s*\|[^|]*\|\s*)$/.exec(lines[i] ?? "");
  if (!cells) throw new Error(`${INDEX_FILE}: linha do ADR ${number} não encontrada no índice`);
  lines[i] = `${cells[1]}${status}${cells[2]}`;
  return lines.join("\n");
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
      options: {
        dir: { type: "string", default: "docs/adr" },
        date: { type: "string" },
        supersedes: { type: "string" },
      },
    });
    const title = positionals.join(" ");
    if (!title.trim()) {
      console.error(USAGE);
      process.exit(2);
    }
    const created = createAdr({
      dir: values.dir,
      title,
      ...(values.date ? { date: values.date } : {}),
      ...(values.supersedes !== undefined ? { supersedes: values.supersedes } : {}),
    });
    console.log(`new-adr: criado ${created.path}`);
    if (created.supersedes) {
      console.log(`new-adr: ${join(values.dir, created.supersedes)} marcado como substituído por ${created.file}`);
    }
    console.log(`new-adr: índice ${join(values.dir, INDEX_FILE)} atualizado; preencha Contexto, Decisão, Alternativas e Consequências.`);
  } catch (error) {
    console.error(`new-adr: ${error instanceof Error ? error.message : String(error)}`);
    console.error(USAGE);
    process.exit(1);
  }
}
