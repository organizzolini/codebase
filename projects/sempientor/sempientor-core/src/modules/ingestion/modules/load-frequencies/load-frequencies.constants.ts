import { z } from "zod";

// 🔐 Private Constants

// 🔑 Public Constants

/** A load that has written nothing, which batches add up from. */
export const EMPTY_LOAD_SUMMARY = {
  linesRead: 0,
  malformed: 0,
  resumedFrom: 0,
  rowsWritten: 0,
} as const;

/** One corpus row: a word and a whole count of its occurrences. */
export const frequencyRowSchema = z.strictObject({
  occurrences: z
    .string()
    .regex(/^\d+$/)
    .transform(Number)
    .pipe(z.number().int()),
  word: z.string().trim().min(1),
});

/** The language of a corpus, a code such as en. */
export const languageSchema = z.string().min(1).default("en");

// $1 is the language, $2 the words, $3 the counts; a reload overwrites a changed count.
/** Upserts one batch of corpus rows by language and word. */
export const UPSERT_FREQUENCIES_SQL = `
  insert into corpus_frequencies (language, word, occurrences)
  select $1, f.word, f.occurrences
    from unnest($2::text[], $3::bigint[]) as f(word, occurrences)
  on conflict on constraint corpus_frequencies_language_word
  do update set occurrences = excluded.occurrences, updated_at = now()
   where corpus_frequencies.occurrences is distinct from excluded.occurrences`;
