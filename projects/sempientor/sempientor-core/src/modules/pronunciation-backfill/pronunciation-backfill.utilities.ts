import { pronunciationSource } from "@codebase/sempientor-db";

import {
  ARPABET_CONSONANTS,
  ARPABET_VOWELS,
  BACKFILL_ACCENT,
  DICTIONARY_COMMENT_PREFIX,
  dictionaryEntrySchema,
  EMPTY_BACKFILL_SUMMARY,
  LEGAL_ONSETS,
  UNSTRESSED_VOWELS,
} from "./pronunciation-backfill.constants";

import type {
  BackfillPlan,
  DictionaryEntry,
  ParsedDictionaryLine,
  PronunciationBackfillSummary,
  Syllable,
} from "./pronunciation-backfill.types";
import type { Pronunciation } from "@codebase/sempientor-db";

// 🌎 Public Functions

/** The two runs' counts added; the resume point stays the first's. */
export function addBackfillSummaries(
  first: PronunciationBackfillSummary,
  second: PronunciationBackfillSummary,
): PronunciationBackfillSummary {
  return {
    entriesRead: first.entriesRead + second.entriesRead,
    linesRead: first.linesRead + second.linesRead,
    malformed: first.malformed + second.malformed,
    pronunciationsWritten:
      first.pronunciationsWritten + second.pronunciationsWritten,
    resumedFrom: first.resumedFrom,
    skippedLexicon: first.skippedLexicon + second.skippedLexicon,
    unmatched: first.unmatched + second.unmatched,
    wordsMatched: first.wordsMatched + second.wordsMatched,
  };
}

/** Converts ARPAbet phones to General American IPA, with stress marks and syllable dots. */
export function arpabetToIpa(phones: string[]): string {
  // Syllables break after the maximal legal onset; stress 1 becomes ˈ and 2
  // becomes ˌ before its syllable, replacing the dot.
  const syllables = syllabify(phones);

  const body = syllables
    .map(({ ipa, stress }, index) =>
      index === 0 || stress !== "" ? `${stress}${ipa}` : `.${ipa}`,
    )
    .join("");

  return `/${body}/`;
}

/** Reads one `word PH1 PH2 …` line; blank and `;;;` lines are `blank`, other invalid ones `malformed`. */
export function parseDictionaryLine(line: string): ParsedDictionaryLine {
  const text = line.trim();

  if (text === "" || text.startsWith(DICTIONARY_COMMENT_PREFIX)) {
    return { kind: "blank" };
  }

  const [word = "", ...phones] = text.split(/\s+/);
  const parsed = dictionaryEntrySchema.safeParse({ phones, word });

  if (!parsed.success) {
    return { kind: "malformed" };
  }

  return {
    entry: {
      ipa: arpabetToIpa(parsed.data.phones),
      key: parsed.data.word.replace(/\(\d+\)$/, "").toLowerCase(),
    },
    kind: "entry",
  };
}

/** Decides what a batch writes: lexicon-pronounced matches are skipped, the rest get one row per transcription. */
export function planBackfill(
  entries: DictionaryEntry[],
  wordIds: ReadonlyMap<string, string[]>,
  withLexicon: ReadonlySet<string>,
): BackfillPlan {
  const rows = new Map<string, Partial<Pronunciation>>();
  let skippedLexicon = 0;
  let unmatched = 0;
  let wordsMatched = 0;

  for (const { ipa, key } of entries) {
    const matches = wordIds.get(key) ?? [];

    unmatched += matches.length === 0 ? 1 : 0;
    wordsMatched += matches.length;

    for (const wordId of matches) {
      if (withLexicon.has(wordId)) {
        skippedLexicon += 1;
      } else {
        rows.set(`${wordId}\u0000${ipa}`, {
          accent: BACKFILL_ACCENT,
          ipa,
          source: pronunciationSource.pronunciationDictionary,
          wordId,
        });
      }
    }
  }

  return {
    counts: {
      ...EMPTY_BACKFILL_SUMMARY,
      pronunciationsWritten: rows.size,
      skippedLexicon,
      unmatched,
      wordsMatched,
    },
    rows: [...rows.values()],
  };
}

// 🔏 Private Functions

/** How many of the cluster's leading consonants stay in the previous syllable. */
function codaLength(cluster: string[]): number {
  for (let length = 0; length < cluster.length; length += 1) {
    const onset = cluster.slice(length);

    if (
      onset.length === 1 ? onset[0] !== "NG" : LEGAL_ONSETS.has(onset.join(" "))
    ) {
      return length;
    }
  }

  return cluster.length;
}

/** Whether the phone is a vowel, which alone carries a stress digit. */
function isVowel(phone: string): boolean {
  return /\d$/.test(phone);
}

/** The IPA of one ARPAbet phone, its stress digit read for vowels. */
function phoneIpa(phone: string): string {
  const base = phone.replace(/\d$/, "");
  const consonant = ARPABET_CONSONANTS[base];

  if (consonant !== undefined) {
    return consonant;
  }

  const stressed = ARPABET_VOWELS[base] ?? "";

  return phone.endsWith("0") ? (UNSTRESSED_VOWELS[base] ?? stressed) : stressed;
}

/** The IPA stress mark of the vowel's digit: primary, secondary, or none. */
function stressOf(phone: string): string {
  return (
    ({ "1": "ˈ", "2": "ˌ" } as Record<string, string>)[phone.slice(-1)] ?? ""
  );
}

/** Splits the phones around their vowels, giving each syllable the longest legal onset. */
function syllabify(phones: string[]): Syllable[] {
  const nuclei = phones.flatMap((phone, index) =>
    isVowel(phone) ? [index] : [],
  );

  if (nuclei.length === 0) {
    return [
      { ipa: phones.map((phone) => phoneIpa(phone)).join(""), stress: "" },
    ];
  }

  return nuclei.map((nucleus, position) => {
    const previous = nuclei[position - 1];
    const next = nuclei[position + 1];
    const start =
      previous === undefined
        ? 0
        : previous + 1 + codaLength(phones.slice(previous + 1, nucleus));
    const end =
      next === undefined
        ? phones.length
        : nucleus + 1 + codaLength(phones.slice(nucleus + 1, next));

    return {
      ipa: phones
        .slice(start, end)
        .map((phone) => phoneIpa(phone))
        .join(""),
      stress: phones
        .slice(nucleus, nucleus + 1)
        .map((phone) => stressOf(phone))
        .join(""),
    };
  });
}
