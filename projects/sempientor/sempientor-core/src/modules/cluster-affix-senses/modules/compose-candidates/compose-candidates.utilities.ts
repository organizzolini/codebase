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

/** Applies a sense to each base, as one derivation per distinct form. */
export function deriveCandidates(
  profile: AffixSenseProfile,
  bases: readonly Base[],
): Derivation[] {
  const kind = composableKind(profile.kind);
  const derivations = new Map<string, Derivation>();

  for (const base of bases) {
    const form = adjoin(base.form, profile.form, kind);

    if (!derivations.has(form)) {
      derivations.set(form, { form, parts: orderParts(profile, base, kind) });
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

  throw new Error(`Only a prefix or a suffix composes, not a ${kind}`);
}

/** The affix part, with its sense, and the base part, in word order. */
function orderParts(
  profile: AffixSenseProfile,
  base: Base,
  kind: "prefix" | "suffix",
): DerivationPart[] {
  const affix = {
    morphemeId: profile.morphemeId,
    position: kind === "prefix" ? 0 : 1,
    senseId: profile.senseId,
  };
  const root = {
    morphemeId: base.morphemeId,
    position: kind === "prefix" ? 1 : 0,
    senseId: null,
  };

  return [affix, root].toSorted((a, b) => a.position - b.position);
}
