import { z } from "zod";

// 🔐 Private Constants

const ARPABET_VOWEL = "AA|AE|AH|AO|AW|AY|EH|ER|EY|IH|IY|OW|OY|UH|UW";

const ARPABET_CONSONANT =
  "B|CH|D|DH|F|G|HH|JH|K|L|M|N|NG|P|R|S|SH|T|TH|V|W|Y|Z|ZH";

/** Vowels carry a stress digit, consonants never do. */
const ARPABET_PHONE = new RegExp(
  `^(?:(?:${ARPABET_VOWEL})[012]|${ARPABET_CONSONANT})$`,
);

// 🔑 Public Constants

/** The language whose word rows a dictionary entry can match. */
export const BACKFILL_LANGUAGE = "en";

/** Prefixes each backfill checkpoint name, apart from ingestion's file-and-size names. */
export const BACKFILL_CHECKPOINT_PREFIX = "pronunciation-dictionary:";

/** A run that has written nothing, which batches add up from. */
export const EMPTY_BACKFILL_SUMMARY = {
  entriesRead: 0,
  linesRead: 0,
  malformed: 0,
  pronunciationsWritten: 0,
  resumedFrom: 0,
  skippedLexicon: 0,
  unmatched: 0,
  wordsMatched: 0,
} as const;

/** The accent of every backfilled row; the dictionary names none. */
export const BACKFILL_ACCENT = "";

/** Marks a line of notes, ignored like a blank one. */
export const DICTIONARY_COMMENT_PREFIX = ";;;";

/** A dictionary line split on whitespace: the word, then ARPAbet phones. */
export const dictionaryEntrySchema = z.object({
  phones: z.array(z.string().regex(ARPABET_PHONE)).min(1),
  word: z.string().regex(/^[^\s()]+(?:\(\d+\))?$/),
});

/** ARPAbet consonants as General American IPA. */
export const ARPABET_CONSONANTS: Readonly<Record<string, string>> = {
  B: "b",
  CH: "tʃ",
  D: "d",
  DH: "ð",
  F: "f",
  G: "ɡ",
  HH: "h",
  JH: "dʒ",
  K: "k",
  L: "l",
  M: "m",
  N: "n",
  NG: "ŋ",
  P: "p",
  R: "ɹ",
  S: "s",
  SH: "ʃ",
  T: "t",
  TH: "θ",
  V: "v",
  W: "w",
  Y: "j",
  Z: "z",
  ZH: "ʒ",
};

/** ARPAbet vowels as General American IPA, as stressed. */
export const ARPABET_VOWELS: Readonly<Record<string, string>> = {
  AA: "ɑ",
  AE: "æ",
  AH: "ʌ",
  AO: "ɔ",
  AW: "aʊ",
  AY: "aɪ",
  EH: "ɛ",
  ER: "ɝ",
  EY: "eɪ",
  IH: "ɪ",
  IY: "i",
  OW: "oʊ",
  OY: "ɔɪ",
  UH: "ʊ",
  UW: "u",
};

/** The vowels that change when unstressed: schwa and r-coloured schwa. */
export const UNSTRESSED_VOWELS: Readonly<Record<string, string>> = {
  AH: "ə",
  ER: "ɚ",
};

/** Consonant clusters that may open an English syllable, space-joined ARPAbet. */
export const LEGAL_ONSETS: ReadonlySet<string> = new Set([
  "B L",
  "B R",
  "B Y",
  "D R",
  "D W",
  "D Y",
  "F L",
  "F R",
  "F Y",
  "G L",
  "G R",
  "HH Y",
  "K L",
  "K R",
  "K W",
  "K Y",
  "L Y",
  "M Y",
  "N Y",
  "P L",
  "P R",
  "P Y",
  "S F",
  "SH R",
  "S K",
  "S K L",
  "S K R",
  "S K W",
  "S L",
  "S M",
  "S N",
  "S P",
  "S P L",
  "S P R",
  "S T",
  "S T R",
  "S W",
  "S Y",
  "TH R",
  "TH W",
  "T R",
  "T W",
  "V Y",
]);
