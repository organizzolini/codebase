import { z } from "zod";

import type { MorphemeKind } from "@codebase/sempientor-db";

// 🔐 Private Constants

// 🔑 Public Constants

/** Marks a survey's parameters as a phonotactic survey's. */
export const SURVEY_MARKER = "phonotactic";

/** Marks a survey's parameters as a semantic survey's. */
export const SEMANTIC_SURVEY_MARKER = "semantic";

/** Candidates written per statement. */
export const BATCH_SIZE = 1000;

/** A letter three times in a row, which English never writes. */
export const BREAKS_SPELLING = /(.)\1\1/u;

// The default review's filter over a reading aliased r: not breaking spelling, and not a
// plain existing word (isPlainExistingWord is its TypeScript form; a test pins they agree).
/** The SQL condition a reading must meet to be shown by default. */
export const SHOWN_BY_DEFAULT_SQL = `not r.breaks_spelling and (r.word_id is null or r.new_sense)`;

/** The most affixes a form may carry, whatever a run asks. */
export const DEPTH_LIMIT = 4;

/** What a composition run is told; each field defaults. */
export const composeCoinagesInputSchema = z.strictObject({
  form: z.string().min(1).optional(),
  language: z.string().min(1).default("en"),
  maximumCoinagesPerSense: z.number().int().min(1).default(50_000),
  minimumProductivity: z.number().int().min(1).default(1),
});

// $1 is the survey's parameters; its natural key makes the key order irrelevant.
/** The survey for the parameters, created once and touched on a rerun. */
export const SURVEY_SQL = `
  insert into surveys (kind, parameters)
  values ('morphological', $1::jsonb)
  on conflict on constraint surveys_kind_parameters
  do update set updated_at = now()
  returning id`;

// $1 is the language, $2 the optional form, $3 the affix parts of speech, $4 the
// composable kinds. A sense selects the parts of speech its induction stored,
// without the affix kinds, and produces those of the words it is a member of.
/** Affix senses with members, heaviest first, and their parts of speech. */
export const AFFIX_SENSE_PROFILES_SQL = `
  with chosen as (
    select s.id as sense_id, s.morpheme_id, s.position, f.form, f.kind::text as kind,
           s.selected_parts_of_speech as selects
      from morpheme_senses s
      join morphemes f on f.id = s.morpheme_id
     where f.language = $1
       and f.kind::text = any($4::text[])
       and ($2::text is null or f.form = $2)),
  produced as (
    select x.sense_id, count(*)::int as weight,
           array_agg(distinct w.part_of_speech order by w.part_of_speech) as produces
      from chosen c
      join morpheme_sense_members x on x.sense_id = c.sense_id
      join word_morphemes m on m.id = x.word_morpheme_id
      join words w on w.id = m.word_id
     group by x.sense_id)
  select c.sense_id as "senseId", c.morpheme_id as "affixId", c.form, c.kind,
         c.position, p.weight,
         array(select u from unnest(c.selects) as u
                where u <> all($3::text[]) order by u) as selects,
         p.produces
    from chosen c
    join produced p on p.sense_id = c.sense_id
   order by p.weight desc, c.position, c.morpheme_id`;

// $1 is the language, $2 the optional form, $3 the composable kinds, $4 the
// fewest real splits. Every sense of an affix is composed, none is chosen.
/** Every sense of the affixes, with the parts of speech it selects. */
export const READING_SENSES_SQL = `
  select s.id as "senseId", s.morpheme_id as "morphemeId", f.form,
         f.kind::text as kind, s.position,
         coalesce(s.selected_parts_of_speech, '{}'::text[]) as selects
    from morpheme_senses s
    join morphemes f on f.id = s.morpheme_id
   where f.language = $1
     and f.kind::text = any($3::text[])
     and ($2::text is null or f.form = $2)
     and f.word_count >= $4
   order by f.form, f.kind, s.position`;

// $1 is the language; a base is a root that is a word, with its parts of speech.
/** Roots that are whole words, with their parts of speech. */
export const READING_BASES_SQL = `
  select r.id as "morphemeId", r.form,
         array_agg(distinct w.part_of_speech order by w.part_of_speech) as "partsOfSpeech"
    from morphemes r
    join words w on w.language = r.language and w.lemma = r.form
   where r.language = $1 and r.kind = 'root' and r.word_id is not null
     and r.form ~ '^[a-z]+$'
   group by r.id, r.form
   order by r.form, r.id`;

// $1 the root ids and $2 the affix ids, pair by pair; a base already split on the affix would repeat it.
/** The pairs whose base word is already split on the affix. */
export const REPEATED_PAIRS_SQL = `
  select p.root_id as "rootId", p.affix_id as "affixId"
    from unnest($1::uuid[], $2::uuid[]) as p(root_id, affix_id)
    join morphemes r on r.id = p.root_id
   where exists (
     select 1 from words w
       join word_morphemes m on m.word_id = w.id
      where w.language = r.language and w.lemma = r.form
        and m.morpheme_id = p.affix_id)`;

// $1 is the survey, $2 the language; a rerun rewrites only what differs.
/** Adds readings, flagged and never filtered, and refreshes a changed flag. */
export const READINGS_SQL = `
  insert into coinages
    (survey_id, form, parts_key, breaks_spelling, part_of_speech_matches, word_id)
  select $1, r.form, r.parts_key, r.breaks, r.matches,
         (select w.id from words w
           where w.language = $2 and w.lemma = r.form
           order by w.part_of_speech, w.etymology_number limit 1)
    from unnest($3::text[], $4::text[], $5::boolean[], $6::boolean[])
      as r(form, parts_key, breaks, matches)
  on conflict on constraint coinages_survey_form_parts_key do update
    set breaks_spelling = excluded.breaks_spelling,
        part_of_speech_matches = excluded.part_of_speech_matches,
        word_id = excluded.word_id, updated_at = now()
  where (coinages.breaks_spelling, coinages.part_of_speech_matches,
         coinages.word_id)
        is distinct from (excluded.breaks_spelling, excluded.part_of_speech_matches,
                          excluded.word_id)`;

// $1 is the survey; a part names its reading by form and parts key.
/** Adds the parts of readings just written, in word order. */
export const READING_PARTS_SQL = `
  insert into coinage_parts (coinage_id, position, morpheme_id, sense_id)
  select c.id, t.position, t.morpheme_id, t.sense_id
    from unnest($2::text[], $3::text[], $4::smallint[], $5::uuid[], $6::uuid[])
      as t(form, parts_key, position, morpheme_id, sense_id)
    join coinages c
      on c.survey_id = $1 and c.form = t.form and c.parts_key = t.parts_key
  on conflict on constraint coinage_parts_coinage_position do update
    set morpheme_id = excluded.morpheme_id, sense_id = excluded.sense_id,
        updated_at = now()
  where (coinage_parts.morpheme_id, coinage_parts.sense_id)
        is distinct from (excluded.morpheme_id, excluded.sense_id)`;

// Until then the planner knows only earlier surveys, expects no rows of this one, and scoring it never ends.
/** Gives the planner the size of a survey just written. */
export const ANALYZE_READINGS_SQL = "analyze coinages, coinage_parts";

// $1 is the survey.
/** How many readings the survey holds. */
export const READING_COUNT_SQL = `
  select count(*)::int as count from coinages where survey_id = $1`;

/** Root glosses kept in a coinage's description. */
export const ROOT_GLOSS_LIMIT = 3;

/** The sampling tier of the judge, the least free one. */
export const JUDGE_TIER = "validator";

// Prefix and suffix are legacy and never written: affixes carry them.
/** How each morpheme kind is written in a description. */
export const MORPHEME_LABELS: Record<MorphemeKind, (form: string) => string> = {
  circumfix: (form) => `${form}-…`,
  infix: (form) => `-${form}-`,
  interfix: (form) => `-${form}-`,
  prefix: (form) => `${form}-`,
  root: (form) => form,
  suffix: (form) => `-${form}`,
};

// $1 is the coinage ids, $2 the root glosses to keep. A root is described by the
// glosses of the words spelled as it, an affix by its induced definition.
/** Each part of the coinages, in word order, with what describes it. */
export const DESCRIPTION_PARTS_SQL = `
  select p.coinage_id as "coinageId",
         m.form,
         m.kind::text as kind,
         s.definition,
         array(
           select g.gloss
             from senses g
            where m.kind = 'root' and g.word_id = m.word_id
            order by g.position, g.gloss
            limit $2) as glosses
    from coinage_parts p
    join morphemes m on m.id = p.morpheme_id
    left join morpheme_senses s on s.id = p.sense_id
   where p.coinage_id = any($1::uuid[])
   order by p.coinage_id, p.position`;

/** An embedding reply that holds fewer vectors than texts sent. */
export class MeaningEmbeddingCountError extends Error {
  constructor(sent: number, received: number) {
    super(`The model embedded ${received} of ${sent} descriptions.`);
    this.name = "MeaningEmbeddingCountError";
  }
}
