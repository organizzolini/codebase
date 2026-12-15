import type {
  AffixSenseProfile,
  Base,
  Derivation,
  DerivationPart,
} from "./compose-candidates.types";

// 🌎 Public Functions

/** Joins an affix to a base, dropping a silent e or turning y to i. */
export function adjoin(
  base: string,
  affix: string,
  kind: "prefix" | "suffix",
): string {
  if (kind === "prefix") {
    return affix + base;
  }

  if (/^[aeiou]/.test(affix) && /.[^aeiou]e$/.test(base)) {
    return base.slice(0, -1) + affix;
  }

  if (/[^aeiou]y$/.test(base) && !affix.startsWith("i")) {
    return `${base.slice(0, -1)}i${affix}`;
  }

  return base + affix;
}

/** Orders two forms by code point, as the database orders lowercase letters. */
export function compareForms(a: string, b: string): number {
  if (a === b) {
    return 0;
  }

  return a < b ? -1 : 1;
}

/** Applies a sense to each base, as one derivation per distinct form. */
export function deriveCandidates(
  profile: AffixSenseProfile,
  bases: readonly Base[],
): Derivation[] {
  return stackCandidates(
    profile,
    bases.map(({ form, morphemeId }) => ({
      form,
      parts: [
        { affixId: null, position: 0, rootId: morphemeId, senseId: null },
      ],
      // Placeholder: only the derived form's parts of speech are read for stacking.
      produces: [],
    })),
  );
}

/** The text on one line with Markdown-significant characters escaped, so it cannot open a heading, list, quote, table, link or tag. */
export function escapeMarkdown(text: string): string {
  const line = text.replaceAll(/\s+/gu, " ").trim();

  return line
    .replaceAll(/[\\`*_[\]<>|~&]/gu, String.raw`\$&`)
    .replaceAll("://", String.raw`:\//`)
    .replace(/^(#+|[-+>])/u, String.raw`\$1`)
    .replace(/^(\d+)([.)])/u, String.raw`$1\$2`);
}

/** Applies a sense to forms already composed, whose last affix gave their part of speech. */
export function stackCandidates(
  profile: AffixSenseProfile,
  frontier: readonly Derivation[],
): Derivation[] {
  const kind = composableKind(profile.kind);
  const derivations = new Map<string, Derivation>();

  for (const base of frontier) {
    const form = adjoin(base.form, profile.form, kind);

    if (!derivations.has(form)) {
      derivations.set(form, {
        form,
        parts: stackParts(profile, base.parts, kind),
        produces: profile.produces,
      });
    }
  }

  return [...derivations.values()];
}

// 🔏 Private Functions

/** The affix kind, which must attach by concatenation. */
function composableKind(kind: string): "prefix" | "suffix" {
  if (kind === "prefix" || kind === "suffix") {
    return kind;
  }

  throw new Error(`Unsupported affix kind: ${kind}`);
}

/** The parts of a form with the affix part added at its edge. */
function stackParts(
  profile: AffixSenseProfile,
  parts: readonly DerivationPart[],
  kind: "prefix" | "suffix",
): DerivationPart[] {
  const affix = {
    affixId: profile.affixId,
    rootId: null,
    senseId: profile.senseId,
  };

  return kind === "prefix"
    ? [
        { ...affix, position: 0 },
        ...parts.map((part) => ({ ...part, position: part.position + 1 })),
      ]
    : [...parts, { ...affix, position: parts.length }];
}
