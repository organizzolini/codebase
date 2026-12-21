import {
  AFFRICATES,
  DROPPED_MARKS,
  KEY_SEPARATOR,
  SLOTS,
  SYLLABIC_MARKS,
  SYLLABLE_BREAKS,
  SYLLABLE_END,
  SYLLABLE_START,
  TRANSCRIPTION_CHARACTERS,
  VOWELS,
} from "./learn-phonotactics.constants";

import type {
  BiphoneRow,
  PhonotacticCounts,
  SegmentRow,
  Syllable,
  SyllableEvents,
} from "./learn-phonotactics.types";
import type { SyllableSlot } from "@codebase/sempientor-db";

// 🌎 Public Functions

/** Orders text by code unit, so row order never depends on the locale. */
export function compareText(a: string, b: string): number {
  if (a === b) {
    return 0;
  }

  return a < b ? -1 : 1;
}

/** A counts accumulator holding nothing yet. */
export function emptyCounts(): PhonotacticCounts {
  return {
    biphones: new Map(),
    segments: { coda: new Map(), nucleus: new Map(), onset: new Map() },
  };
}

/** Splits a phonemic transcription into syllables, or undefined when its structure is not clean. */
export function parseTranscription(ipa: string): Syllable[] | undefined {
  const body = /^\/([^/]+)\/$/u.exec(ipa)?.[1];
  const text = body
    ?.normalize("NFD")
    .replaceAll(DROPPED_MARKS, "")
    .replaceAll("g", "ɡ");

  if (text === undefined || !TRANSCRIPTION_CHARACTERS.test(text)) {
    return undefined;
  }

  const syllables: Syllable[] = [];

  for (const chunk of text.split(SYLLABLE_BREAKS).filter(Boolean)) {
    const syllable = toSyllable(splitSegments(chunk));

    if (syllable === undefined) {
      return undefined;
    }

    syllables.push(syllable);
  }

  return syllables.length === 0 ? undefined : syllables;
}

/** One syllable's positioned segments and its adjacent pairs, edge markers included. */
export function syllableEvents(syllable: Syllable): SyllableEvents {
  const positioned = SLOTS.flatMap((slot) =>
    syllable[slot].map((segment, slotIndex) => ({
      segment,
      slot,
      slotIndex,
    })),
  );
  const pairs: [string, string][] = [];
  let preceding = SYLLABLE_START;

  for (const following of [
    ...syllable.onset,
    ...syllable.nucleus,
    ...syllable.coda,
    SYLLABLE_END,
  ]) {
    pairs.push([preceding, following]);
    preceding = following;
  }

  return { pairs, segments: positioned };
}

/** Adds each syllable's positions and adjacent pairs to `counts`, `weight` times. */
export function tally(
  counts: PhonotacticCounts,
  syllables: readonly Syllable[],
  weight: number,
): void {
  for (const syllable of syllables) {
    const { pairs, segments } = syllableEvents(syllable);

    for (const { segment, slot, slotIndex } of segments) {
      increment(
        counts.segments[slot],
        `${slotIndex}${KEY_SEPARATOR}${segment}`,
        weight,
      );
    }

    for (const pair of pairs) {
      increment(counts.biphones, pair.join(KEY_SEPARATOR), weight);
    }
  }
}

/** Turns counts into rows, each with its share of its position or preceding segment. */
export function toRows(counts: PhonotacticCounts): {
  biphones: BiphoneRow[];
  segments: SegmentRow[];
} {
  const biphoneEntries = [...counts.biphones].map(([key, occurrences]) => {
    const [preceding = "", following = ""] = key.split(KEY_SEPARATOR);

    return { following, occurrences, preceding };
  });

  return {
    biphones: withShares(biphoneEntries, ({ preceding }) => preceding).toSorted(
      (a, b) =>
        compareText(a.preceding, b.preceding) ||
        compareText(a.following, b.following),
    ),
    segments: SLOTS.flatMap((slot) => segmentRows(slot, counts.segments[slot])),
  };
}

// 🔏 Private Functions

/** Adds `amount` to the entry under `key`. */
function increment(
  counts: Map<string, number>,
  key: string,
  amount: number,
): void {
  counts.set(key, (counts.get(key) ?? 0) + amount);
}

/** Whether a segment is a vowel, or a consonant marked syllabic. */
function isNucleus(value: string): boolean {
  return VOWELS.has(value.charAt(0)) || SYLLABIC_MARKS.test(value);
}

/** One slot's rows, each with its share of its position, in a stable order. */
function segmentRows(
  slot: SyllableSlot,
  counts: ReadonlyMap<string, number>,
): SegmentRow[] {
  const entries = [...counts].map(([key, occurrences]) => {
    const [index = "", segment = ""] = key.split(KEY_SEPARATOR);

    return { occurrences, segment, slotIndex: Number(index) };
  });

  return withShares(entries, ({ slotIndex }) => slotIndex)
    .map((entry) => ({ ...entry, slot }))
    .toSorted(
      (a, b) => a.slotIndex - b.slotIndex || compareText(a.segment, b.segment),
    );
}

/** Splits one syllable's text into segments: a letter with its marks, an affricate as one. */
function splitSegments(chunk: string): string[] {
  const segments: string[] = [];

  for (const grapheme of chunk.match(/\P{M}\p{M}*/gu) ?? []) {
    const last = segments.at(-1);

    if (
      last !== undefined &&
      (/^\p{Lm}/u.test(grapheme) || AFFRICATES[grapheme] === last)
    ) {
      segments[segments.length - 1] = `${last}${grapheme}`;
    } else {
      segments.push(grapheme);
    }
  }

  return segments;
}

/** Splits segments around one run of nucleus segments, undefined unless there is exactly one. */
function toSyllable(segments: readonly string[]): Syllable | undefined {
  const first = segments.findIndex((value) => isNucleus(value));
  const last = segments.findLastIndex((value) => isNucleus(value));
  const nucleus = segments.slice(first, last + 1);

  if (first === -1 || !nucleus.every((value) => isNucleus(value))) {
    return undefined;
  }

  return {
    coda: segments.slice(last + 1),
    nucleus,
    onset: segments.slice(0, first),
  };
}

/** The entries, each with its share of the occurrences in its group. */
function withShares<Entry extends { occurrences: number }>(
  entries: readonly Entry[],
  groupOf: (entry: Entry) => number | string,
): (Entry & { probability: number })[] {
  const groups = new Map<number | string, Entry[]>();

  for (const entry of entries) {
    const group = groupOf(entry);

    groups.set(group, [...(groups.get(group) ?? []), entry]);
  }

  return [...groups.values()].flatMap((members) => {
    const total = members.reduce(
      (sum, { occurrences }) => sum + occurrences,
      0,
    );

    return members.map((member) => ({
      ...member,
      probability: member.occurrences / total,
    }));
  });
}
