import { z } from "zod";

// 🔐 Private Constants

// 🔑 Public Constants

/** A run that has assayed nothing, which batches add up from. */
export const EMPTY_SUMMARY = {
  assayed: 0,
  both: 0,
  corpusOnly: 0,
  lexiconOnly: 0,
  passed: 0,
} as const;

/** What an attestation run is told; each field but the survey defaults. */
export const attestCandidatesInputSchema = z.strictObject({
  batchSize: z.number().int().min(1).default(10_000),
  minimumOccurrences: z.number().int().min(1).default(1),
  surveyId: z.uuid(),
});

// $1 is the survey; a survey records its language, and English is the default.
/** The language the survey's candidates are spelled in. */
export const SURVEY_LANGUAGE_SQL = `
  select coalesce(parameters->>'language', 'en') as language
    from surveys where id = $1`;

// $1 is the survey, $2 the batch size, $3 the language, $4 the occurrence floor. A form is attested
// when its lower case spells a lemma or a corpus word, so each source is scanned once per batch.
/** The next pending candidates, each with whether a source attests it. */
export const FINDINGS_SQL = `
  with batch as (
    select id, lower(form) as folded
      from candidates
     where survey_id = $1 and attestation_verdict is null
     order by id
     limit $2),
  lexicon as (
    select distinct lower(lemma) as folded
      from words
     where language = $3 and lower(lemma) in (select folded from batch)),
  corpus as (
    select distinct lower(word) as folded
      from corpus_frequencies
     where language = $3 and occurrences >= $4
       and lower(word) in (select folded from batch))
  select b.id as "candidateId",
         lexicon.folded is not null as lexicon,
         corpus.folded is not null as corpus
    from batch b
    left join lexicon on lexicon.folded = b.folded
    left join corpus on corpus.folded = b.folded
   order by b.id`;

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

/** Names a corpus stream's checkpoint, apart from the lexicon's. */
export const CHECKPOINT_PREFIX = "corpus-frequencies:";

// $1 is the language, $2 the words, $3 the counts; a reload overwrites a changed count.
/** Upserts one batch of corpus rows by language and word. */
export const UPSERT_FREQUENCIES_SQL = `
  insert into corpus_frequencies (language, word, occurrences)
  select $1, f.word, f.occurrences
    from unnest($2::text[], $3::bigint[]) as f(word, occurrences)
  on conflict on constraint corpus_frequencies_language_word
  do update set occurrences = excluded.occurrences, updated_at = now()
   where corpus_frequencies.occurrences is distinct from excluded.occurrences`;
