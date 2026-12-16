import { z } from "zod";

import { AFFIX_KINDS } from "../../../cluster-affix-senses/cluster-affix-senses.constants";

// 🔐 Private Constants

// 🔑 Public Constants

/** Share of content words two senses must share to agree. */
export const MATCH_THRESHOLD = 0.2;

/** Shortest word that counts as content when senses are compared. */
export const MIN_TOKEN_LENGTH = 3;

/** Common words that say nothing about what an affix means. */
export const STOP_WORDS: ReadonlySet<string> = new Set([
  "and",
  "are",
  "for",
  "from",
  "has",
  "that",
  "the",
  "this",
  "used",
  "with",
]);

/** What a diff run is told; each field defaults. */
export const diffAffixSensesInputSchema = z.strictObject({
  form: z.string().min(1).optional(),
  kind: z.enum(AFFIX_KINDS).optional(),
  language: z.string().min(1).default("en"),
});

// $1 is the language, $2 and $3 the optional form and kind.
/** Each induced sense of the matching affixes, in position order. */
export const INDUCED_SENSES_SQL = `
  select e.id as "affixId", e.form, e.kind::text as kind,
         s.position, s.definition
    from morpheme_senses s
    join morphemes e on e.id = s.morpheme_id
   where e.language = $1
     and e.kind in ('prefix', 'suffix')
     and ($2::text is null or e.form = $2)
     and ($3::text is null or e.kind::text = $3)
   order by e.form, e.kind, s.position`;

// $1 is the language, $2 and $3 the optional form and kind.
/** The dictionary's glosses for each matching affix, entry by entry. */
export const DICTIONARY_SENSES_SQL = `
  select e.id as "affixId", s.gloss
    from morphemes e
    join words w
      on w.language = e.language
     and lower(trim(both '-' from w.lemma)) = e.form
     and w.part_of_speech = e.kind::text
    join senses s on s.word_id = w.id
   where e.language = $1
     and ($2::text is null or e.form = $2)
     and ($3::text is null or e.kind::text = $3)
     and exists (select 1 from morpheme_senses i where i.morpheme_id = e.id)
   order by e.id, w.etymology_number, s.position`;
