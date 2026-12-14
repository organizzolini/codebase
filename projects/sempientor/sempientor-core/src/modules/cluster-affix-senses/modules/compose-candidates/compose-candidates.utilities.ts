import { BREAKS_SPELLING } from "./compose-candidates.constants";

import type {
  AffixSenseProfile,
  Base,
  Derivation,
  DerivationPart,
  Reading,
  ReadingBase,
  ReadingSense,
} from "./compose-candidates.types";

// 🌎 Public Functions

/**
 *
 */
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

/** Applies a sense to the bases that fit it first, then the rest, up to the limit; a base fitting is a flag, not a filter. */
export function composeReadings(
  sense: ReadingSense,
  bases: readonly ReadingBase[],
  limit: number,
): { readings: Reading[]; truncated: boolean } {
  const kind = composableKind(sense.kind);
  const fits = (base: ReadingBase): boolean =>
    base.partsOfSpeech.some((partOfSpeech) =>
      sense.selects.includes(partOfSpeech),
    );
  const ordered = [
    ...bases.filter((base) => fits(base)),
    ...bases.filter((base) => !fits(base)),
  ];
  const readings = ordered.slice(0, limit).map((base) => {
    const form = adjoin(base.form, sense.form, kind);

    return {
      base,
      breaksSpelling: BREAKS_SPELLING.test(form),
      form,
      matches: fits(base),
      partsKey: readingParts({ base, sense })
        .map((part) => partKey(part))
        .join("|"),
      sense,
    };
  });

  return { readings, truncated: ordered.length > limit };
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

/** Joins an affix to a base, dropping a silent e or turning y to i. */
/** Whether a reading is a plain existing word: spelled as a word, with no new sense of it. */
export function isPlainExistingWord(reading: {
  readonly newSense: boolean;
  readonly wordId: null | string;
}): boolean {
  return reading.wordId !== null && !reading.newSense;
}

/** The base and the affix sense of a reading in word order, the root without a sense. */
export function readingParts(reading: {
  base: ReadingBase;
  sense: ReadingSense;
}): { morphemeId: string; senseId: null | string }[] {
  const root = { morphemeId: reading.base.morphemeId, senseId: null };
  const affix = {
    morphemeId: reading.sense.morphemeId,
    senseId: reading.sense.senseId,
  };

  return reading.sense.kind === "prefix" ? [affix, root] : [root, affix];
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

/** One part as its place in a parts key: `morpheme_id:sense_id`, the sense empty for a root. */
function partKey(part: { morphemeId: string; senseId: null | string }): string {
  return `${part.morphemeId}:${part.senseId ?? ""}`;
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
