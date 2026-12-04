# Design

## Context

Ver proposal.md (Why). O exemplo precisa ser pequeno, determinístico e sem dependências, para não distrair do fluxo que ele demonstra.

## Goals / Non-Goals

**Goals:**

- Função pura `slugify(input, options?)` com comportamento totalmente descrito pelos cenários da spec.
- Tratar acentos do português (e demais diacríticos latinos) sem tabela manual.

**Non-Goals:**

- Transliteração de alfabetos não latinos (cirílico, CJK etc.): caracteres sem equivalente ASCII são descartados.
- Garantir unicidade do slug (responsabilidade de quem persiste).

## Decisions

- Remover diacríticos com `String.prototype.normalize("NFKD")` seguido da remoção das marcas combinantes (`\p{M}`). Alternativa considerada: tabela de substituição manual, descartada por ser incompleta e difícil de manter.
- Qualquer sequência de caracteres fora de `[a-z0-9]` vira um único hífen; hífens nas pontas são removidos. Mantém a regra simples e previsível.
- `maxLength` corta o slug já normalizado e remove o hífen final que o corte possa deixar. Valores que não sejam inteiros positivos geram `RangeError`, em vez de serem ignorados silenciosamente.

## Risks / Trade-offs

- [Textos só com caracteres não latinos geram slug vazio] → documentado na spec; quem chama decide o fallback.
