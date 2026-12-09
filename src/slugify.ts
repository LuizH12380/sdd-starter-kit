/**
 * Exemplo mínimo do kit: gera slugs para URLs.
 * Comportamento especificado em openspec/specs/example-slugify/spec.md.
 */
export interface SlugifyOptions {
  /** Tamanho máximo do slug (inteiro positivo). */
  maxLength?: number;
}

export function slugify(input: string, options: SlugifyOptions = {}): string {
  const { maxLength } = options;
  if (maxLength !== undefined && (!Number.isInteger(maxLength) || maxLength <= 0)) {
    throw new RangeError(`maxLength deve ser um inteiro positivo, recebido: ${maxLength}`);
  }

  let slug = input
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  if (maxLength !== undefined && slug.length > maxLength) {
    slug = slug.slice(0, maxLength).replace(/-+$/, "");
  }

  return slug;
}
// teste do lembrete de spec delta
// segundo push
