import { describe, expect, it } from "vitest";
import { slugify } from "../src/slugify.js";

// Cada teste corresponde a um cenário da spec `example-slugify`
// (openspec/specs/example-slugify/spec.md).

describe("Requirement: Gerar slug a partir de texto", () => {
  it("Scenario: Texto com maiúsculas e pontuação", () => {
    expect(slugify("Olá, Mundo!")).toBe("ola-mundo");
  });

  it("Scenario: Separadores repetidos e espaços nas pontas", () => {
    expect(slugify("  --Spec   Driven__Development--  ")).toBe("spec-driven-development");
  });

  it("Scenario: Números são preservados", () => {
    expect(slugify("Node 22 LTS")).toBe("node-22-lts");
  });
});

describe("Requirement: Remover acentos e diacríticos", () => {
  it("Scenario: Acentos e cedilha do português", () => {
    expect(slugify("Ação, Reação e Pão de Açúcar")).toBe("acao-reacao-e-pao-de-acucar");
  });

  it("Scenario: Texto sem nenhum caractere aproveitável", () => {
    expect(slugify("!!! ★ ???")).toBe("");
  });
});

describe("Requirement: Limitar o tamanho do slug", () => {
  it("Scenario: Corte no meio de uma palavra", () => {
    expect(slugify("Spec Driven Development", { maxLength: 10 })).toBe("spec-drive");
  });

  it("Scenario: Corte logo depois de um separador", () => {
    expect(slugify("Spec Driven Development", { maxLength: 5 })).toBe("spec");
  });

  it.each([0, -3, 2.5, Number.NaN])("Scenario: maxLength inválido (%s)", (maxLength) => {
    expect(() => slugify("qualquer texto", { maxLength })).toThrow(RangeError);
  });
});
