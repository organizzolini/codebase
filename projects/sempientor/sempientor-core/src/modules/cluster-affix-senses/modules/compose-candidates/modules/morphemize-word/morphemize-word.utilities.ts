import { adjoin, compareForms } from "../../compose-candidates.utilities";

import { MINIMUM_ROOT_LENGTH } from "./morphemize-word.constants";

import type {
  Affix,
  PlainAffixPiece,
  PlainSequence,
  RootForm,
  Split,
  SplitPartRow,
  WordSense,
  WordSenseRow,
} from "./morphemize-word.types";

// 🌎 Public Functions

/**
 * Every form a peeled affix may spell: the word's substrings, each with a silent
 * e added or an i written as y.
 */
export function affixForms(word: string): string[] {
  const forms = new Set<string>();

  for (let start = 0; start < word.length; start += 1) {
    for (let end = start + 1; end <= word.length; end += 1) {
      const piece = word.slice(start, end);

      forms.add(piece);
      forms.add(`${piece}e`);

      if (piece.endsWith("i")) {
        forms.add(`${piece.slice(0, -1)}y`);
      }
    }
  }

  return [...forms];
}

/** The spellings a lemma may take: lowercase, capitalized and upper case. */
export function caseVariants(forms: readonly string[]): string[] {
  return [
    ...new Set(
      forms.flatMap((form) => [
        form,
        form.charAt(0).toUpperCase() + form.slice(1),
        form.toUpperCase(),
      ]),
    ),
  ];
}

/** Reads each split of the word as one sequence, stated when Wiktionary lists it. */
export function groupSplitParts(
  rows: readonly SplitPartRow[],
): PlainSequence[] {
  const groups = new Map<string, SplitPartRow[]>();

  for (const row of rows) {
    groups.set(row.splitId, [...(groups.get(row.splitId) ?? []), row]);
  }

  return [...groups.values()].map((parts) =>
    plainSequence(
      parts
        .toSorted((a, b) => a.position - b.position)
        .map(({ form, kind, morphemeId, usage }) => ({
          form,
          kind,
          morphemeId,
          usage,
        })),
      parts.some(({ inWiktionary }) => inWiktionary),
    ),
  );
}

/** Merges sequences by their pieces, the first of each kept; stated come first. */
export function mergeSequences(
  sequences: readonly PlainSequence[],
): PlainSequence[] {
  const merged = new Map<string, PlainSequence>();

  for (const sequence of sequences) {
    const key = sequenceKey(sequence);

    if (!merged.has(key)) {
      merged.set(key, sequence);
    }
  }

  return [...merged.values()];
}

/** Builds a sequence, its affixUsage the usage of its non-root pieces. */
export function plainSequence(
  morphemes: PlainSequence["morphemes"],
  stated: boolean,
): PlainSequence {
  return {
    affixUsage: morphemes.reduce(
      (total, { kind, usage }) => (kind === "root" ? total : total + usage),
      0,
    ),
    morphemes,
    stated,
  };
}

/** Drops the whole word as one root only when an etymology states a breakdown. */
export function preferDecomposed(
  sequences: readonly PlainSequence[],
): PlainSequence[] {
  return sequences.some(
    ({ morphemes, stated }) => stated && morphemes.length > 1,
  )
    ? sequences.filter(({ morphemes }) => morphemes.length > 1)
    : [...sequences];
}

/** Orders sequences: stated first, then fewest morphemes, most used affixes, key. */
export function rankSequences(
  sequences: readonly PlainSequence[],
): PlainSequence[] {
  return sequences.toSorted(
    (a, b) =>
      Number(b.stated) - Number(a.stated) ||
      a.morphemes.length - b.morphemes.length ||
      b.affixUsage - a.affixUsage ||
      compareForms(sequenceKey(a), sequenceKey(b)),
  );
}

/** The pieces of a sequence as one string, which names it. */
export function sequenceKey(sequence: PlainSequence): string {
  return sequence.morphemes
    .map(({ form, kind }) => `${kind}:${form}`)
    .join("|");
}

/** Reads a split as a sequence, prefixes then root then suffixes. */
export function splitSequence(split: Split, root: RootForm): PlainSequence {
  return plainSequence(
    [
      ...split.prefixes.map((piece) => plainAffix(piece)),
      { form: root.form, kind: "root", morphemeId: root.morphemeId, usage: 0 },
      ...split.suffixes.map((piece) => plainAffix(piece)),
    ],
    false,
  );
}

/** Every way to peel up to `maximumAffixes` known affixes off the word. */
export function splitWord(
  word: string,
  affixes: readonly Affix[],
  maximumAffixes: number,
): Split[] {
  const prefixes = affixes.filter(({ kind }) => kind === "prefix");
  const suffixes = affixes.filter(({ kind }) => kind === "suffix");
  const splits = new Map<string, Split>();

  for (const [front, rest] of peelPrefixes(word, prefixes, maximumAffixes)) {
    for (const [back, root] of peelSuffixes(
      rest,
      suffixes,
      maximumAffixes - front.length,
    )) {
      if (root.length >= MINIMUM_ROOT_LENGTH) {
        const key = [...front, ...back, root]
          .map((piece) =>
            typeof piece === "string" ? piece : `${piece.kind}:${piece.form}`,
          )
          .join("|");

        splits.set(key, { prefixes: front, root, suffixes: back });
      }
    }
  }

  return [...splits.values()];
}

/** Reads sense rows into senses by form; a row with no sense adds none. */
export function wordSensesByForm(
  rows: readonly WordSenseRow[],
): Map<string, WordSense[]> {
  const byForm = new Map<string, WordSense[]>();

  for (const row of rows) {
    const senses = byForm.get(row.form) ?? [];

    if (row.senseId !== null && row.gloss !== null && row.position !== null) {
      senses.push({
        etymologyNumber: row.etymologyNumber,
        examples: row.examples ?? [],
        gloss: row.gloss,
        partOfSpeech: row.partOfSpeech,
        position: row.position,
        senseId: row.senseId,
        source: "lexicon",
        wordId: row.wordId,
      });
    }

    byForm.set(row.form, senses);
  }

  return byForm;
}

// 🔏 Private Functions

/** Every chain of prefixes from the left edge, with what is left. */
function peelPrefixes(
  rest: string,
  prefixes: readonly Affix[],
  budget: number,
): [Affix[], string][] {
  const further = prefixes
    .filter(
      (prefix) =>
        budget > 0 &&
        rest.length > prefix.form.length &&
        rest.startsWith(prefix.form),
    )
    .flatMap((prefix) =>
      peelPrefixes(rest.slice(prefix.form.length), prefixes, budget - 1).map(
        ([chain, left]): [Affix[], string] => [[prefix, ...chain], left],
      ),
    );

  return [[[], rest], ...further];
}

/** Every chain of suffixes from the right edge, in word order, with the root left. */
function peelSuffixes(
  rest: string,
  suffixes: readonly Affix[],
  budget: number,
): [Affix[], string][] {
  const further = suffixes
    .filter(
      (suffix) =>
        budget > 0 &&
        rest.length > suffix.form.length &&
        rest.endsWith(suffix.form),
    )
    .flatMap((suffix) =>
      restoredBases(rest, suffix).flatMap((base) =>
        peelSuffixes(base, suffixes, budget - 1).map(
          ([chain, root]): [Affix[], string] => [[...chain, suffix], root],
        ),
      ),
    );

  return [[[], rest], ...further];
}

/** An affix as a piece of a sequence. */
function plainAffix({ form, kind, morphemeId, usage }: Affix): PlainAffixPiece {
  return { form, kind, morphemeId, usage };
}

/** The bases that give `form` when the suffix is adjoined, by the same spelling rules. */
function restoredBases(form: string, suffix: Affix): string[] {
  const stripped = form.slice(0, -suffix.form.length);
  const candidates = [stripped, `${stripped}e`];

  if (stripped.endsWith("i")) {
    candidates.push(`${stripped.slice(0, -1)}y`);
  }

  return candidates.filter(
    (base) => adjoin(base, suffix.form, "suffix") === form,
  );
}
