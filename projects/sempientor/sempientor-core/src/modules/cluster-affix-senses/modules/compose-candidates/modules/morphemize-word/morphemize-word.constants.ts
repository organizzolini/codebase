import { z } from "zod";

// 🔐 Private Constants

/** How many words split on a morpheme: the sum of its counts per part of speech. */
const MORPHEME_USAGE_SQL = `(select coalesce(sum(p.word_count), 0) from morpheme_speech_parts p where p.morpheme_id = f.id)::int`;

// 🔑 Public Constants

/** The longest word accepted, in letters. */
export const WORD_LENGTH_LIMIT = 64;

/** The shortest root a segmentation may leave. */
export const MINIMUM_ROOT_LENGTH = 2;

/** The most sequences a request may ask for. */
export const SEQUENCE_LIMIT = 50;

/** A request: the word is lowercased letters. */
export const morphemizeWordInputSchema = z.strictObject({
  language: z.string().min(1).default("en"),
  limit: z.number().int().min(1).max(SEQUENCE_LIMIT).default(5),
  word: z
    .string()
    .trim()
    .toLowerCase()
    .min(1)
    .max(WORD_LENGTH_LIMIT)
    .regex(/^\p{L}+$/u, "must be letters only"),
});

// $1 is the language, $2 the forms in their case variants, $3 the affix parts of speech. A
// word with no gloss still returns a row, so it still counts as attested.
/** Senses of the words spelled as the forms, in dictionary order. */
export const WORD_SENSES_SQL = `
  select w.id as "wordId", lower(w.lemma) as form, w.part_of_speech as "partOfSpeech",
         w.etymology_number as "etymologyNumber", s.id as "senseId",
         s.position, s.gloss, s.examples
    from words w
    left join senses s on s.word_id = w.id
   where w.language = $1 and w.lemma = any($2::text[])
     and w.part_of_speech <> all($3::text[])
   order by form, w.part_of_speech, w.etymology_number, w.id, s.position, s.id`;

// $1 is the language, $2 the word's case variants, $3 the affix parts of speech. Each
// split of the word is a row per morpheme in word order: stated splits are listed by
// Wiktionary (in_wiktionary), the rest were discovered. Usage is the words bearing the morpheme.
/** Every split of the word, stated or discovered, one row per morpheme in word order. */
export const SPLIT_PARTS_SQL = `
  select m.word_id::text || ':' || m.split::text as "splitId", m.position,
         m.in_wiktionary as "inWiktionary",
         m.morpheme_id as "morphemeId", f.form, f.kind::text as kind,
         ${MORPHEME_USAGE_SQL} as usage
    from words w
    join word_morphemes m on m.word_id = w.id
    join morpheme_forms f on f.id = m.morpheme_id
   where w.language = $1 and w.lemma = any($2::text[]) and w.part_of_speech <> all($3::text[])
   order by m.word_id, m.split, m.position`;

// $1 is the language, $2 the forms a peel may meet: the word's substrings and their
// restored spellings. Two lookups by the unique key, one per kind, never an OR.
/** The discovered prefixes and suffixes among those forms, with their usage. */
export const AFFIXES_SQL = `
  select f.id as "morphemeId", f.form, f.kind::text as kind, ${MORPHEME_USAGE_SQL} as usage
    from morpheme_forms f
   where f.language = $1 and f.kind = 'prefix' and f.form = any($2::text[])
  union all
  select f.id as "morphemeId", f.form, f.kind::text as kind, ${MORPHEME_USAGE_SQL} as usage
    from morpheme_forms f
   where f.language = $1 and f.kind = 'suffix' and f.form = any($2::text[])
  order by form, kind, "morphemeId"`;

// $1 is the language, $2 the candidate roots' case variants, $3 the affix parts of speech.
/** The candidate roots some attested word is spelled as, with their morpheme. */
export const ROOTS_SQL = `
  select r.form,
         (select m.id from morpheme_forms m
           where m.language = $1 and m.kind = 'root' and m.form = r.form) as "morphemeId"
    from (select distinct lower(w.lemma) as form from words w
           where w.language = $1 and w.lemma = any($2::text[])
             and w.part_of_speech <> all($3::text[])) r
   order by r.form`;

// $1 is the morpheme ids.
/** The induced senses of the morphemes, with how many occurrences realize each. */
export const AFFIX_SENSES_SQL = `
  select s.id as "senseId", s.morpheme_id as "morphemeId", s.position, s.definition,
         (select count(*) from morpheme_sense_members t where t.sense_id = s.id)::int as members
    from morpheme_senses s
   where s.morpheme_id = any($1::uuid[])
   order by s.morpheme_id, s.position, s.id`;
