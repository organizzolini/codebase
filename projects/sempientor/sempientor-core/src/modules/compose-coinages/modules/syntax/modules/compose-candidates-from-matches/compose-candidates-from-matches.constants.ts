import { z } from "zod";

// 🔐 Private Constants

const probability = z.number().min(0).max(1);

// 🔑 Public Constants

/** Candidates kept for screening unless a call says otherwise. */
export const DEFAULT_MAXIMUM_CANDIDATES = 200;

/** The most candidates a call may keep. */
export const MAXIMUM_CANDIDATES = 1000;

/** The most affixes a candidate may carry. */
export const MAXIMUM_DEPTH = 2;

/** Candidates whose meaning is checked unless a call says otherwise. */
export const DEFAULT_MEANING_CHECKS = 50;

/** Similar senses kept per candidate unless a call says otherwise. */
export const COMPOSE_DEFAULT_NEIGHBORS = 3;

/** Extra senses fetched, to drop a candidate's own roots. */
export const NEIGHBOR_SLACK = 20;

/** Absorbs the rounding of `exp(log(floor))` in a floor test. */
export const FLOOR_TOLERANCE = 1 + 1e-9;

/** Roots composition accepts: lowercase letters only, as the survey's bases. */
export const COMPOSABLE_ROOT = /^[a-z]+$/u;

/** A root as the morpheme matcher returns it. */
export const matchedRootSchema = z.strictObject({
  form: z.string().min(1),
  gloss: z.string(),
  lemma: z.string().min(1),
  morphemeId: z.uuid(),
  partOfSpeech: z.string().min(1),
  senseId: z.uuid(),
  similarity: z.number(),
  wordId: z.uuid(),
});

/** An affix as the morpheme matcher returns it. */
export const matchedAffixSchema = z.strictObject({
  form: z.string().min(1),
  gloss: z.string(),
  kind: z.string().min(1),
  memberCount: z.int().min(0),
  morphemeId: z.uuid(),
  senseId: z.uuid(),
  similarity: z.number(),
});

/** What a composition is told; each field but the matches defaults. */
export const composeFromMatchesInputSchema = z.strictObject({
  affixes: z.array(matchedAffixSchema).max(50),
  language: z.string().min(1).default("en"),
  maximumCandidates: z
    .int()
    .min(1)
    .max(MAXIMUM_CANDIDATES)
    .default(DEFAULT_MAXIMUM_CANDIDATES),
  maximumDepth: z.int().min(1).max(MAXIMUM_DEPTH).default(1),
  maximumMeaningChecks: z.int().min(0).max(500).default(DEFAULT_MEANING_CHECKS),
  minimumOccurrences: z.int().min(1).default(1),
  minimumProductivity: z.int().min(1).default(1),
  minimumWordlikeness: probability.optional(),
  neighbors: z.int().min(1).max(20).default(COMPOSE_DEFAULT_NEIGHBORS),
  roots: z.array(matchedRootSchema).max(50),
});

// $1 is the language and $2 the candidate forms. A word attests a form its lower case spells, as attestation folds.
/** The attested words spelled as the candidate forms. */
export const ATTESTED_SQL = `
  select w.id as "wordId", lower(w.lemma) as form, w.part_of_speech as "partOfSpeech"
    from words w
   where w.language = $1 and lower(w.lemma) = any($2::text[])
   order by lower(w.lemma), w.part_of_speech, w.id`;

// $1 is the language, $2 the forms, $3 the occurrence floor; one query, not one per candidate.
/** The most corpus occurrences of each form, at the floor or above. */
export const CORPUS_ATTESTED_SQL = `
  select lower(word) as form, max(occurrences)::float8 as occurrences
    from corpus_frequencies
   where language = $1 and occurrences >= $3 and lower(word) = any($2::text[])
   group by lower(word)`;

// $1 is the matched sense ids. A dictionary sense is said as its word is; an induced
// sense, as the dictionary entry spelling its affix (-er, un-) is.
/** Slashed transcriptions of the senses' words, in a fixed order. */
export const PRONUNCIATIONS_SQL = `
  select r."senseId", r.ipa
    from (
      select s.id as "senseId", p.ipa, p.source, p.accent
        from senses s
        join pronunciations p on p.word_id = s.word_id
       where s.id = any($1::uuid[]) and p.ipa like '/%/'
      union all
      select m.id as "senseId", p.ipa, p.source, p.accent
        from morpheme_senses m
        join morphemes a on a.id = m.morpheme_id
        join words w on w.language = a.language and w.part_of_speech = a.kind::text
         and w.lemma = case a.kind when 'prefix' then a.form || '-' else '-' || a.form end
        join pronunciations p on p.word_id = w.id
       where m.id = any($1::uuid[]) and p.ipa like '/%/'
    ) r
   order by r."senseId", r.source, r.accent, r.ipa`;

// $1 is the induced sense ids.
/** The induced definitions of the affix senses applied. */
export const DEFINITIONS_SQL = `
  select id, definition from morpheme_senses where id = any($1::uuid[])`;

/** A judge that answered for a different number of candidates than it was shown. */
export class MeaningJudgeCountError extends Error {
  constructor(shown: number, answered: number) {
    super(`The judge answered for ${answered} of ${shown} candidates.`);
    this.name = "MeaningJudgeCountError";
  }
}

// $1 is the sense ids, which come back in that order.
/** Each sense's word and gloss, in the order of the ids. */
export const NEIGHBOR_SENSES_SQL = `
  select s.id as "senseId", w.lemma, w.part_of_speech as "partOfSpeech", s.gloss
    from senses s
    join words w on w.id = s.word_id
   where s.id = any($1::uuid[])
   order by array_position($1::uuid[], s.id)`;
