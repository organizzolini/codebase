import { z } from "zod";

import { AFFIX_KINDS } from "../discover-affixes/discover-affixes.constants";

import { DEFAULT_MAXIMUM_SENSES } from "./modules/cluster-affix-senses/cluster-affix-senses.constants";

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

/** Timeouts in a row that mean the model is down. */
export const MAX_TIMEOUTS_IN_A_ROW = 5;

/** Bump when the prompt text changes, so older definitions are recognizable. */
export const INDUCTION_PROMPT_VERSION = "prompt-2";

/** What an induction run is told. */
export const induceDefinitionsInputSchema = z.strictObject({
  embeddingModel: z.string().min(1).optional(),
  exampleWords: z.int().min(1).max(50).default(DEFAULT_EXAMPLE_WORDS),
  force: z.boolean().default(false),
  form: z.string().min(1).optional(),
  kind: z.enum(AFFIX_KINDS).optional(),
  language: z.string().min(1).default("en"),
  limit: z.int().min(1).optional(),
  maximumSenses: z.int().min(1).default(DEFAULT_MAXIMUM_SENSES),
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

// $1 and $3 are a sense's words and the word senses that placed them, $2 the most words to return; the first count is of all its words.
/** The sense's words, most occurrences first, with glosses used. */
export const SENSE_WORDS_SQL = `
  with used as (
    select v.word_id, v.word_sense_id
      from unnest($1::uuid[], $3::uuid[]) as v(word_id, word_sense_id))
  select w.id, w.lemma, w.part_of_speech as "partOfSpeech",
         count(*) over () as "totalWords",
         coalesce((select array_agg(g.gloss order by g.position)
                     from (select distinct s.position, s.gloss
                             from senses s
                            where s.id in (select u.word_sense_id from used u
                                            where u.word_id = w.id)) g),
                  array[]::text[]) as glosses
    from used o
    join words w on w.id = o.word_id
   group by w.id, w.lemma, w.part_of_speech
   order by count(*) desc, w.lemma, w.id
   limit $2`;

/** Why a sense was left without a definition. */
export const FAILURE_REASONS = {
  badResponse: "The model's response did not match the schema",
  timeout: "The model kept timing out",
} as const;
