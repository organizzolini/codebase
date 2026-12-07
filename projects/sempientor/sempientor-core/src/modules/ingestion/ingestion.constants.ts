import { z } from "zod";

// 🔐 Private Constants

// 🔑 Public Constants

/** A run that has written nothing, which batches add up from. */
export const EMPTY_SUMMARY = {
  entriesRead: 0,
  linesRead: 0,
  malformed: 0,
  otherLanguage: 0,
  pronunciationsWritten: 0,
  resumedFrom: 0,
  sensesWritten: 0,
  wordsWritten: 0,
} as const;

/** Lines per transaction: one failure costs at most this many lines of rework. */
export const INGESTION_BATCH_SIZE = 500;

/** The only language ingested; the lexicon's other languages are counted and skipped. */
export const LEXICON_LANGUAGE = "en";

/**
 * The fields of a kaikki.org entry (one line of the Wiktionary extract) that
 * ingestion reads. Every other field is dropped, and `etymology_number` is a
 * string in the extract, so it is coerced.
 */
export const lexiconEntrySchema = z.object({
  etymology_number: z.coerce.number().int().nonnegative().optional(),
  etymology_text: z.string().nullish(),
  hyphenations: z.array(z.object({ parts: z.array(z.string()) })).optional(),
  lang_code: z.string(),
  pos: z.string().min(1),
  senses: z.array(
    z.object({
      examples: z.array(z.object({ text: z.string().optional() })).optional(),
      glosses: z.array(z.string()).optional(),
    }),
  ),
  sounds: z
    .array(
      z.object({
        ipa: z.string().optional(),
        tags: z.array(z.string()).optional(),
      }),
    )
    .optional(),
  word: z.string().min(1),
});
