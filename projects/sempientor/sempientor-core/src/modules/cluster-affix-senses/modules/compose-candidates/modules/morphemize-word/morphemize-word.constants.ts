import { z } from "zod";

// 🔐 Private Constants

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

// $1 is the language, $2 the word's case variants, $3 the affix parts of speech. A
// part names a root morpheme or an affix, so the other join finds nothing. Usage is the
// words bearing the affix.
/** Every stated decomposition of the word, parts in word order. */
export const STATED_PARTS_SQL = `
  select z.id as "morphemizationId", p.position,
         coalesce(p.affix_id, p.root_id) as "morphemeId",
         coalesce(a.form, m.form) as form,
         coalesce(a.kind::text, m.kind::text) as kind,
         coalesce(a.word_count, 0)::int as usage
    from words w
    join morphemizations z on z.word_id = w.id and z.status = 'decomposed'
    join morphemization_parts p on p.morphemization_id = z.id
    left join affixes a on a.id = p.affix_id
    left join morphemes m on m.id = p.root_id
   where w.language = $1 and w.lemma = any($2::text[]) and w.part_of_speech <> all($3::text[])
   order by z.id, p.position`;

// $1 is the language, $2 the forms a peel may meet: the word's substrings and their
// restored spellings. Two lookups by the unique key, one per kind, never an OR.
/** The discovered prefixes and suffixes among those forms, with their usage. */
export const AFFIXES_SQL = `
  select a.id as "morphemeId", a.form, a.kind::text as kind, a.word_count::int as usage
    from affixes a
   where a.language = $1 and a.kind = 'prefix' and a.form = any($2::text[])
  union all
  select a.id as "morphemeId", a.form, a.kind::text as kind, a.word_count::int as usage
    from affixes a
   where a.language = $1 and a.kind = 'suffix' and a.form = any($2::text[])
  order by form, kind, "morphemeId"`;

// $1 is the language, $2 the candidate roots' case variants, $3 the affix parts of speech.
/** The candidate roots some attested word is spelled as, with their morpheme. */
export const ROOTS_SQL = `
  select r.form,
         (select m.id from morphemes m
           where m.language = $1 and m.kind = 'root' and m.form = r.form) as "morphemeId"
    from (select distinct lower(w.lemma) as form from words w
           where w.language = $1 and w.lemma = any($2::text[])
             and w.part_of_speech <> all($3::text[])) r
   order by r.form`;

// $1 is the morpheme ids.
/** The induced senses of the morphemes, with how many occurrences realize each. */
export const AFFIX_SENSES_SQL = `
  select s.id as "senseId", s.affix_id as "morphemeId", s.position, s.definition,
         (select count(*) from morpheme_sense_members t where t.sense_id = s.id)::int as members
    from morpheme_senses s
   where s.affix_id = any($1::uuid[])
   order by s.affix_id, s.position, s.id`;
