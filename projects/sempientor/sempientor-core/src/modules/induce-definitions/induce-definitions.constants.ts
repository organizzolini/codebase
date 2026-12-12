import { z } from "zod";

import { affixKind } from "@codebase/sempientor-db";

import { DEFAULT_AFFIX_LIMIT } from "../cluster-affix-senses/cluster-affix-senses.constants";

// 🔐 Private Constants

// 🔑 Public Constants

/** Attested words shown to the model for a sense. */
export const DEFAULT_EXAMPLE_WORDS = 12;

/** Glosses shown for each attested word, from the senses it used. */
export const MAX_GLOSSES_PER_WORD = 3;

/** Characters kept of each gloss before it is shown. */
export const MAX_GLOSS_LENGTH = 120;

/** Characters a stored definition may have at most. */
export const MAX_DEFINITION_LENGTH = 200;

/** Bump when the prompt text changes, so older definitions are recognizable. */
export const INDUCTION_PROMPT_VERSION = "prompt-2";

/** What an induction run is told. */
export const induceDefinitionsInputSchema = z.strictObject({
  affixes: z.int().min(1).default(DEFAULT_AFFIX_LIMIT),
  exampleWords: z.int().min(1).max(50).default(DEFAULT_EXAMPLE_WORDS),
  force: z.boolean().default(false),
  form: z.string().min(1).optional(),
  kind: z.enum(affixKind).optional(),
  language: z.string().min(1).default("en"),
  limit: z.int().min(1).optional(),
  offset: z.int().min(0).default(0),
});

/** What the model is asked to return. */
export const definitionOutputSchema = z.object({
  definition: z
    .string()
    .describe("What the affix adds to a word, in at most twenty words"),
});

/** A stored definition: trimmed, not empty and not overlong. */
export const definitionSchema = z
  .string()
  .trim()
  .min(1, "The definition is empty")
  .max(
    MAX_DEFINITION_LENGTH,
    `The definition is longer than ${MAX_DEFINITION_LENGTH} characters`,
  );

// $1 is the language, $2 and $3 the optional form and kind, $4 whether to redo defined senses, $5 the limit, $6 and $7 the affixes to skip and to take.
/** Senses to define, widest affix of the window first. */
export const PENDING_SENSES_SQL = `
  select s.id, e.form, e.kind::text as kind, s.position
    from (select a.id, a.form, a.kind, a.word_count
            from affixes a
           where a.language = $1
             and ($2::text is null or a.form = $2)
             and ($3::text is null or a.kind::text = $3)
             and exists (select 1 from word_affixes l where l.affix_id = a.id)
           order by a.word_count desc, a.id
          offset $6 limit $7::int) e
    join morpheme_senses s on s.affix_id = e.id
   where $4::boolean or s.definition is null
   order by e.word_count desc, e.id, s.position, s.id
   limit $5::int`;

/** How many matching senses already have a definition. */
export const DEFINED_SENSES_SQL = `
  select count(*) as count
    from morpheme_senses s
    join affixes e on e.id = s.affix_id
   where e.language = $1
     and ($2::text is null or e.form = $2)
     and ($3::text is null or e.kind::text = $3)
     and s.definition is not null`;

// $1 is the sense, $2 the most words to return; the first count is of all its words.
/** The sense's words, most occurrences first, with glosses used. */
export const SENSE_WORDS_SQL = `
  with used as (
    select l.word_id, t.word_sense_id
      from morpheme_sense_members t
      join word_affixes l on l.id = t.word_affix_id
     where t.sense_id = $1)
  select w.id, w.lemma, w.part_of_speech as "partOfSpeech",
         count(*) over () as "totalWords",
         coalesce((select array_agg(g.gloss order by g.position)
                     from (select distinct s.position, s.gloss
                             from senses s
                            where s.id in (select u.word_sense_id from used u
                                            where u.word_id = w.id)
                               or (s.word_id = w.id
                                   and exists (select 1 from used u
                                                where u.word_id = w.id
                                                  and u.word_sense_id is null))) g),
                  array[]::text[]) as glosses
    from used o
    join words w on w.id = o.word_id
   group by w.id, w.lemma, w.part_of_speech
   order by count(*) desc, w.lemma, w.id
   limit $2`;

/** Why a sense was left without a definition. */
export const FAILURE_REASONS = {
  badResponse: "The model's response did not match the schema",
  noWords: "The sense has no attested words to define it from",
} as const;
