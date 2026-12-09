import { execFileSync } from "node:child_process";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { analyzeChanges, MARKER, reminderComment } from "../scripts/check-spec-delta.mjs";

const SCRIPT = resolve(import.meta.dirname, "../scripts/check-spec-delta.mjs");

function run(input: string, args: string[] = []) {
  return execFileSync("node", [SCRIPT, ...args], { encoding: "utf8", input });
}

describe("analyzeChanges: classificação dos arquivos alterados", () => {
  it("pede lembrete quando há código sem spec delta e ignora testes na lista de código", () => {
    const result = analyzeChanges(["src/slugify.ts", "tests/slugify.test.ts"]);

    expect(result.needsReminder).toBe(true);
    expect(result.code).toEqual(["src/slugify.ts"]);
    expect(result.specDeltas).toEqual([]);
  });

  it("não pede lembrete quando há spec delta de change ativa", () => {
    const result = analyzeChanges(["scripts/new-adr.mjs", "openspec/changes/add-x/specs/adr-generator/spec.md"]);

    expect(result.needsReminder).toBe(false);
    expect(result.specDeltas).toEqual(["openspec/changes/add-x/specs/adr-generator/spec.md"]);
  });

  it("aceita spec delta de change arquivada no mesmo PR", () => {
    const result = analyzeChanges(["src/a.ts", "openspec/changes/archive/2026-12-09-add-x/specs/a/spec.md"]);

    expect(result.needsReminder).toBe(false);
  });

  it("não pede lembrete quando só há documentação e testes", () => {
    const result = analyzeChanges(["README.md", "scripts/LEIA.md", "tests/a.test.ts"]);

    expect(result.needsReminder).toBe(false);
    expect(result.code).toEqual([]);
  });

  it("não conta proposal.md como spec delta", () => {
    expect(analyzeChanges(["src/a.ts", "openspec/changes/add-x/proposal.md"]).needsReminder).toBe(true);
  });

  it("não conta spec viva editada direto como spec delta", () => {
    expect(analyzeChanges(["src/a.ts", "openspec/specs/a/spec.md"]).needsReminder).toBe(true);
  });

  it("usa os prefixos de código configurados", () => {
    const result = analyzeChanges(["src/a.ts", "lib/b.py"], { codePrefixes: ["lib/"] });

    expect(result.needsReminder).toBe(true);
    expect(result.code).toEqual(["lib/b.py"]);
  });
});

describe("reminderComment", () => {
  it("começa com o marcador e cita os arquivos, openspec/changes/ e o rótulo sem-spec", () => {
    const comment = reminderComment(analyzeChanges(["src/a.ts"]));

    expect(comment.startsWith(`${MARKER}\n`)).toBe(true);
    expect(MARKER).toBe("<!-- sdd-spec-reminder -->");
    expect(comment).toContain("`src/a.ts`");
    expect(comment).toContain("openspec/changes/");
    expect(comment).toContain("`sem-spec`");
  });
});

describe("CLI scripts/check-spec-delta.mjs", () => {
  it("imprime o comentário quando falta spec delta e sai com código 0", () => {
    const out = run("src/a.ts\n\ntests/a.test.ts\n");

    expect(out.startsWith(MARKER)).toBe(true);
    expect(out).toContain("`src/a.ts`");
  });

  it("não imprime nada quando não há código alterado", () => {
    expect(run("README.md\n")).toBe("");
  });

  it("aceita --code com prefixos separados por vírgula", () => {
    expect(run("src/a.ts\n", ["--code", "lib/,app/"])).toBe("");
    expect(run("app/x.py\n", ["--code", "lib/,app/"])).toContain("`app/x.py`");
  });
});
