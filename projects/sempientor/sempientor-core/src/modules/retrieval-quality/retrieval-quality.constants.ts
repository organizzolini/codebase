import { z } from "zod";

// 🔐 Private Constants

// 🔑 Public Constants

/** Dimensions of the index slice the funnel searches first. */
export const FUNNEL_SLICE_DIMENSIONS = 1024;

/** Rows the slice search keeps for the full-vector re-rank. */
export const FUNNEL_CANDIDATES = 100;

/** The mean reciprocal rank below which the check fails. */
export const GATE_MINIMUM_MRR = 0.78;

/** How far the funnel's MRR may trail exact search. */
export const GATE_FUNNEL_TOLERANCE = 0.01;

/** Senses of each entry that join the corpus, counted from the first. */
export const CORPUS_SENSES_PER_ENTRY = 4;

/** Glosses shorter than this carry too little to describe a sense. */
export const CORPUS_MINIMUM_GLOSS_LENGTH = 15;

/** Words marking a gloss as a form of another word. */
export const FORM_OF_PATTERN =
  /\b(?:plural|alternative|obsolete|misspelling|participle|inflection)\b/iu;

/** The only language whose entries join the corpus. */
export const CORPUS_LANGUAGE = "en";

/** The frozen sample: a corpus and the queries over it. */
export const qualitySampleSchema = z.object({
  queries: z.array(
    z.object({
      expected: z.array(z.string()).min(1),
      id: z.string(),
      senseId: z.string(),
    }),
  ),
  senses: z.array(
    z.object({
      gloss: z.string(),
      id: z.string(),
      partOfSpeech: z.string(),
      word: z.string(),
    }),
  ),
  source: z.string(),
});

/** The parts of a lexicon entry the corpus reads. */
export const corpusEntrySchema = z.object({
  lang_code: z.string(),
  pos: z.string(),
  senses: z
    .array(
      z.object({
        alt_of: z.unknown().optional(),
        form_of: z.unknown().optional(),
        glosses: z.array(z.string()).optional(),
        synonyms: z.array(z.object({ word: z.string() })).optional(),
      }),
    )
    .default([]),
  word: z.string(),
});
