import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { checkAdrs } from "../scripts/check-adr.mjs";
import { createAdr } from "../scripts/new-adr.mjs";

const SCRIPT = resolve(import.meta.dirname, "../scripts/new-adr.mjs");
const TEMPLATE = readFileSync(resolve(import.meta.dirname, "../docs/adr/template.md"), "utf8");

const adr = (num: string, title = "Decisão") => `# ${num}. ${title}

- Status: Aceito
- Data: 2026-12-04

## Contexto

Texto.

## Decisão

Texto.

## Alternativas consideradas

- Outra.

## Consequências

- Algo.
`;

const INDEX_HEAD = "# ADRs\n\nTexto de introdução.\n\n## Índice\n\n| Nº | Título | Status | Data |\n| --- | --- | --- | --- |\n";
const row = (file: string, title = "Decisão") => `| [${file.slice(0, 4)}](${file}) | ${title} | Aceito | 2026-12-04 |\n`;

let dir: string;

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), "new-adr-"));
  write("template.md", TEMPLATE);
});

afterEach(() => {
  rmSync(dir, { recursive: true, force: true });
});

function write(name: string, content: string) {
  writeFileSync(join(dir, name), content);
}

function read(name: string) {
  return readFileSync(join(dir, name), "utf8");
}

function seed(...files: string[]) {
  for (const f of files) write(f, adr(f.slice(0, 4)));
  write("README.md", INDEX_HEAD + files.map((f) => row(f)).join("") + "\nRodapé.\n");
}

function snapshotDir() {
  return Object.fromEntries(readdirSync(dir).sort().map((f) => [f, read(f)]));
}

describe("createAdr: numeração e nome do arquivo", () => {
  it("cria 0002 quando existe só o 0001", () => {
    seed("0001-escolha-de-stack.md");

    const result = createAdr({ dir, title: "Banco de Dados", date: "2026-12-07" });

    expect(result.file).toBe("0002-banco-de-dados.md");
    expect(result.number).toBe("0002");
    expect(existsSync(join(dir, "0002-banco-de-dados.md"))).toBe(true);
  });

  it("usa o maior número + 1 mesmo com buraco na numeração", () => {
    seed("0001-a.md", "0003-c.md");

    expect(createAdr({ dir, title: "Próxima", date: "2026-12-07" }).file).toBe("0004-proxima.md");
  });

  it("gera slug ASCII em kebab-case a partir de título com acentos e pontuação", () => {
    seed("0001-a.md");

    expect(createAdr({ dir, title: "Adoção de Filas: RabbitMQ?", date: "2026-12-07" }).file).toMatch(
      /-adocao-de-filas-rabbitmq\.md$/,
    );
  });
});

describe("createAdr: conteúdo a partir do template", () => {
  it("preenche título e data e mantém o resto do template", () => {
    seed("0001-a.md");

    createAdr({ dir, title: "Banco de Dados", date: "2026-12-07" });
    const content = read("0002-banco-de-dados.md");

    expect(content.split("\n")[0]).toBe("# 0002. Banco de Dados");
    expect(content).toContain("\n- Data: 2026-12-07\n");
    const expected = TEMPLATE.replace(/^# .*$/m, "# 0002. Banco de Dados").replace(
      /^- Data: .*$/m,
      "- Data: 2026-12-07",
    );
    expect(content).toBe(expected);
  });

  it("produz ADR e índice aceitos pelo check-adr", () => {
    seed("0001-a.md");

    createAdr({ dir, title: "Cache distribuído", date: "2026-12-07" });

    expect(checkAdrs(dir)).toEqual([]);
  });

  it("usa a data local de hoje quando a data não é informada", () => {
    seed("0001-a.md");
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, "0");
    const today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;

    const result = createAdr({ dir, title: "Sem data" });

    expect(result.date).toBe(today);
    expect(read(result.file)).toContain(`\n- Data: ${today}\n`);
  });
});

describe("createAdr: índice", () => {
  it("insere a linha nova logo após a última linha de ADR e não altera o resto", () => {
    seed("0001-a.md");
    const before = read("README.md");

    createAdr({ dir, title: "Banco de Dados", date: "2026-12-07" });

    const newRow = "| [0002](0002-banco-de-dados.md) | Banco de Dados | Proposto | 2026-12-07 |\n";
    expect(read("README.md")).toBe(before.replace(row("0001-a.md"), row("0001-a.md") + newRow));
  });

  it("insere após a linha separadora quando a tabela não tem ADRs", () => {
    write("README.md", INDEX_HEAD + "\nRodapé.\n");

    const result = createAdr({ dir, title: "Primeira decisão", date: "2026-12-07" });

    expect(result.file).toBe("0001-primeira-decisao.md");
    expect(read("README.md")).toBe(
      INDEX_HEAD + "| [0001](0001-primeira-decisao.md) | Primeira decisão | Proposto | 2026-12-07 |\n\nRodapé.\n",
    );
  });
});

describe("createAdr: entradas inválidas", () => {
  it("recusa título sem letras nem dígitos e não cria arquivos", () => {
    seed("0001-a.md");
    const before = snapshotDir();

    expect(() => createAdr({ dir, title: "  !!  ", date: "2026-12-07" })).toThrow(/título/);
    expect(snapshotDir()).toEqual(before);
  });

  it("recusa data fora do formato AAAA-MM-DD", () => {
    seed("0001-a.md");
    const before = snapshotDir();

    expect(() => createAdr({ dir, title: "X", date: "07/12/2026" })).toThrow(/AAAA-MM-DD/);
    expect(snapshotDir()).toEqual(before);
  });

  it("falha quando template.md não existe", () => {
    seed("0001-a.md");
    rmSync(join(dir, "template.md"));
    const before = snapshotDir();

    expect(() => createAdr({ dir, title: "X", date: "2026-12-07" })).toThrow(/template\.md/);
    expect(snapshotDir()).toEqual(before);
  });

  it("falha quando o índice README.md não existe", () => {
    write("0001-a.md", adr("0001"));
    const before = snapshotDir();

    expect(() => createAdr({ dir, title: "X", date: "2026-12-07" })).toThrow(/README\.md/);
    expect(snapshotDir()).toEqual(before);
  });

  it("falha sem criar ADR nem alterar o índice quando não há tabela", () => {
    write("0001-a.md", adr("0001"));
    write("README.md", "# ADRs\n\nSem tabela aqui.\n");
    const before = snapshotDir();

    expect(() => createAdr({ dir, title: "X", date: "2026-12-07" })).toThrow(/tabela/);
    expect(snapshotDir()).toEqual(before);
  });
});

describe("CLI scripts/new-adr.mjs", () => {
  it("cria o ADR, imprime o caminho e sai com código 0", () => {
    seed("0001-a.md");

    const out = execFileSync("node", [SCRIPT, "Cache", "--dir", dir, "--date", "2026-12-07"], { encoding: "utf8" });

    expect(out).toContain(join(dir, "0002-cache.md"));
    expect(existsSync(join(dir, "0002-cache.md"))).toBe(true);
  });

  it("sem título, sai com código diferente de 0 e mostra a forma de uso", () => {
    let status = 0;
    let stderr = "";
    try {
      execFileSync("node", [SCRIPT, "--dir", dir], { encoding: "utf8", stdio: "pipe" });
    } catch (error) {
      const e = error as { status: number; stderr: string };
      status = e.status;
      stderr = e.stderr;
    }

    expect(status).not.toBe(0);
    expect(stderr).toMatch(/Uso: npm run new:adr -- "Título"/);
  });
});

describe("createAdr: substituir um ADR existente (supersedes)", () => {
  it("cria o novo ADR com link para o antigo e marca o antigo como substituído", () => {
    seed("0001-a.md");
    const before = read("0001-a.md");

    const result = createAdr({ dir, title: "Nova stack", date: "2026-12-09", supersedes: "0001" });

    expect(result.file).toBe("0002-nova-stack.md");
    expect(result.supersedes).toBe("0001-a.md");
    const created = read("0002-nova-stack.md");
    expect(created).toContain("\n- Data: 2026-12-09\n- Substitui: [0001](0001-a.md)\n");
    expect(read("0001-a.md")).toBe(
      before.replace("- Status: Aceito", "- Status: Substituído por [0002](0002-nova-stack.md)"),
    );
  });

  it("atualiza a coluna Status do antigo no índice e acrescenta a linha nova", () => {
    seed("0001-a.md");
    const before = read("README.md");

    createAdr({ dir, title: "Nova stack", date: "2026-12-09", supersedes: "0001" });

    const oldRow = "| [0001](0001-a.md) | Decisão | Substituído por [0002](0002-nova-stack.md) | 2026-12-04 |\n";
    const newRow = "| [0002](0002-nova-stack.md) | Nova stack | Proposto | 2026-12-09 |\n";
    expect(read("README.md")).toBe(before.replace(row("0001-a.md"), oldRow + newRow));
  });

  it("aceita o número sem zeros à esquerda", () => {
    seed("0001-a.md", "0002-b.md");

    createAdr({ dir, title: "Troca", date: "2026-12-09", supersedes: "1" });

    expect(read("0001-a.md")).toContain("\n- Status: Substituído por [0003](0003-troca.md)\n");
    expect(read("0002-b.md")).toContain("\n- Status: Aceito\n");
  });

  it("troca a linha Status inteira, inclusive o comentário do template", () => {
    seed("0001-a.md");
    createAdr({ dir, title: "Do template", date: "2026-12-08" });

    createAdr({ dir, title: "Substituta", date: "2026-12-09", supersedes: "0002" });

    const lines = read("0002-do-template.md").split("\n");
    expect(lines.filter((l) => l.startsWith("- Status:"))).toEqual([
      "- Status: Substituído por [0003](0003-substituta.md)",
    ]);
  });

  it("produz ADRs e índice aceitos pelo check-adr", () => {
    seed("0001-a.md");

    createAdr({ dir, title: "Nova stack", date: "2026-12-09", supersedes: "0001" });

    expect(checkAdrs(dir)).toEqual([]);
  });
});

describe("createAdr: substituição inválida", () => {
  it("falha quando o ADR a substituir não existe", () => {
    seed("0001-a.md");
    const before = snapshotDir();

    expect(() => createAdr({ dir, title: "X", date: "2026-12-09", supersedes: "0042" })).toThrow(/0042/);
    expect(snapshotDir()).toEqual(before);
  });

  it("falha quando o ADR já foi substituído", () => {
    seed("0001-a.md", "0002-b.md");
    write("0001-a.md", adr("0001").replace("- Status: Aceito", "- Status: Substituído por [0002](0002-b.md)"));
    const before = snapshotDir();

    expect(() => createAdr({ dir, title: "X", date: "2026-12-09", supersedes: "0001" })).toThrow(/já foi substituído/);
    expect(snapshotDir()).toEqual(before);
  });

  it("falha com valor fora do formato NNNN", () => {
    seed("0001-a.md");
    const before = snapshotDir();

    expect(() => createAdr({ dir, title: "X", date: "2026-12-09", supersedes: "abc" })).toThrow(/NNNN/);
    expect(snapshotDir()).toEqual(before);
  });

  it("falha quando o ADR antigo não tem linha Status", () => {
    seed("0001-a.md");
    write("0001-a.md", adr("0001").replace("- Status: Aceito\n", ""));
    const before = snapshotDir();

    expect(() => createAdr({ dir, title: "X", date: "2026-12-09", supersedes: "0001" })).toThrow(/Status/);
    expect(snapshotDir()).toEqual(before);
  });

  it("falha quando o ADR antigo não está no índice", () => {
    seed("0001-a.md");
    write("README.md", INDEX_HEAD + "\nRodapé.\n");
    const before = snapshotDir();

    expect(() => createAdr({ dir, title: "X", date: "2026-12-09", supersedes: "0001" })).toThrow(/índice/);
    expect(snapshotDir()).toEqual(before);
  });
});

describe("CLI scripts/new-adr.mjs --supersedes", () => {
  it("cria o ADR, marca o antigo e informa as duas coisas", () => {
    seed("0001-a.md");

    const out = execFileSync(
      "node",
      [SCRIPT, "--supersedes", "0001", "Nova stack", "--dir", dir, "--date", "2026-12-09"],
      { encoding: "utf8" },
    );

    expect(out).toContain(join(dir, "0002-nova-stack.md"));
    expect(out).toMatch(/0001-a\.md marcado como substituído/);
    expect(read("0001-a.md")).toContain("- Status: Substituído por [0002](0002-nova-stack.md)");
  });
});
