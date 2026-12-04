import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { checkAdrs, REQUIRED_SECTIONS } from "../scripts/check-adr.mjs";

const validAdr = (num: string, title = "Decisão de exemplo") => `# ${num}. ${title}

- Status: Aceito
- Data: 2026-12-04

## Contexto

Texto.

## Decisão

Texto.

## Alternativas consideradas

- Outra opção.

## Consequências

- Algo muda.
`;

const indexFor = (...files: string[]) =>
  `# ADRs\n\n## Índice\n\n| Nº | Título |\n| --- | --- |\n${files
    .map((f) => `| [${f.slice(0, 4)}](${f}) | Título |`)
    .join("\n")}\n`;

let dir: string;

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), "check-adr-"));
});

afterEach(() => {
  rmSync(dir, { recursive: true, force: true });
});

function write(name: string, content: string) {
  writeFileSync(join(dir, name), content);
}

describe("checkAdrs", () => {
  it("aceita ADRs completos e listados no índice", () => {
    write("0001-stack.md", validAdr("0001"));
    write("0002-banco.md", validAdr("0002"));
    write("README.md", indexFor("0001-stack.md", "0002-banco.md"));
    write("template.md", "# NNNN. Título\n");

    expect(checkAdrs(dir)).toEqual([]);
  });

  it("ignora template.md e README.md na contagem de ADRs", () => {
    write("0001-stack.md", validAdr("0001"));
    write("README.md", indexFor("0001-stack.md"));
    write("template.md", "sem seções");

    expect(checkAdrs(dir)).toEqual([]);
  });

  it.each(REQUIRED_SECTIONS)("acusa a falta da seção obrigatória '%s'", (section) => {
    write("0001-stack.md", validAdr("0001").replace(`## ${section}\n`, ""));
    write("README.md", indexFor("0001-stack.md"));

    expect(checkAdrs(dir)).toEqual([`0001-stack.md: seção obrigatória ausente: "## ${section}"`]);
  });

  it("acusa ADR sem linha de Status", () => {
    write("0001-stack.md", validAdr("0001").replace("- Status: Aceito\n", ""));
    write("README.md", indexFor("0001-stack.md"));

    expect(checkAdrs(dir)).toEqual(['0001-stack.md: linha "- Status: ..." ausente']);
  });

  it("acusa Data fora do formato AAAA-MM-DD", () => {
    write("0001-stack.md", validAdr("0001").replace("2026-12-04", "04/12/2026"));
    write("README.md", indexFor("0001-stack.md"));

    expect(checkAdrs(dir)).toEqual(['0001-stack.md: linha "- Data: AAAA-MM-DD" ausente ou inválida']);
  });

  it("acusa título cujo número não bate com o nome do arquivo", () => {
    write("0001-stack.md", validAdr("0002"));
    write("README.md", indexFor("0001-stack.md"));

    expect(checkAdrs(dir)).toEqual(['0001-stack.md: título deve começar com "# 0001. "']);
  });

  it("acusa ADR que não está no índice", () => {
    write("0001-stack.md", validAdr("0001"));
    write("0002-banco.md", validAdr("0002"));
    write("README.md", indexFor("0001-stack.md"));

    expect(checkAdrs(dir)).toEqual(["0002-banco.md: não está listado em README.md"]);
  });

  it("acusa link do índice para ADR inexistente", () => {
    write("0001-stack.md", validAdr("0001"));
    write("README.md", indexFor("0001-stack.md", "0003-fantasma.md"));

    expect(checkAdrs(dir)).toEqual(["README.md: link para ADR inexistente: 0003-fantasma.md"]);
  });

  it("acusa números de ADR duplicados", () => {
    write("0001-stack.md", validAdr("0001"));
    write("0001-outra.md", validAdr("0001"));
    write("README.md", indexFor("0001-stack.md", "0001-outra.md"));

    expect(checkAdrs(dir)).toEqual(["0001-stack.md: número 0001 repetido em 0001-outra.md"]);
  });

  it("acusa arquivo .md com nome fora do padrão NNNN-titulo.md", () => {
    write("0001-stack.md", validAdr("0001"));
    write("decisao-solta.md", validAdr("0001"));
    write("README.md", indexFor("0001-stack.md"));

    expect(checkAdrs(dir)).toEqual(["decisao-solta.md: nome fora do padrão NNNN-titulo-em-kebab-case.md"]);
  });

  it("acusa ausência do índice README.md", () => {
    write("0001-stack.md", validAdr("0001"));

    expect(checkAdrs(dir)).toEqual(["README.md: índice de ADRs não encontrado"]);
  });

  it("acusa diretório sem nenhum ADR", () => {
    mkdirSync(join(dir, "vazio"));
    write("vazio/README.md", "# ADRs\n");

    expect(checkAdrs(join(dir, "vazio"))).toEqual(["nenhum ADR encontrado (esperado ao menos 0001-*.md)"]);
  });
});
