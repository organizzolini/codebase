import { z } from "zod";

// 🔐 Private Constants

// 🔑 Public Constants

/** Affix kinds that attach by concatenation at one edge. */
export const COMPOSABLE_KINDS = ["prefix", "suffix"] as const;

/** Marks a survey's parameters as a phonotactic survey's. */
export const SURVEY_MARKER = "phonotactic";

/** Marks a survey's parameters as a semantic survey's. */
export const SEMANTIC_SURVEY_MARKER = "semantic";

/** Candidates written per statement. */
export const BATCH_SIZE = 1000;

/** Parts of speech that name an affix, never a base. */
export const AFFIX_PARTS_OF_SPEECH = [
  "circumfix",
  "infix",
  "interfix",
  "prefix",
  "suffix",
] as const;

/** The most affixes a form may carry, whatever a run asks. */
export const DEPTH_LIMIT = 4;

/** What a composition run is told; each field defaults. */
export const composeCandidatesInputSchema = z.strictObject({
  form: z.string().min(1).optional(),
  language: z.string().min(1).default("en"),
  maximumCandidatesPerSense: z.number().int().min(1).default(50_000),
  maximumDepth: z.number().int().min(1).max(DEPTH_LIMIT).default(1),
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
// composable kinds. A sense selects the parts of speech of every word spelled as
// a member's stem (the language and lemma key), so it needs no morpheme.
/** Affix senses with members, heaviest first, and their parts of speech. */
export const SENSES_SQL = `
  with chosen as (
    select s.id as sense_id, s.affix_id, s.position, a.form, a.kind::text as kind
      from morpheme_senses s
      join affixes a on a.id = s.affix_id
     where a.language = $1
       and a.kind::text = any($4::text[])
       and ($2::text is null or a.form = $2)),
  produced as (
    select x.sense_id, count(*)::int as weight,
           array_agg(distinct w.part_of_speech order by w.part_of_speech) as produces
      from chosen c
      join morpheme_sense_members x on x.sense_id = c.sense_id
      join word_affixes xa on xa.id = x.word_affix_id
      join words w on w.id = xa.word_id
     group by x.sense_id),
  selected as (
    select x.sense_id,
           array_agg(distinct bw.part_of_speech order by bw.part_of_speech) as selects
      from chosen c
      join morpheme_sense_members x on x.sense_id = c.sense_id
      join word_affixes xa on xa.id = x.word_affix_id
      join words bw on bw.language = $1 and bw.lemma = xa.stem
     where bw.part_of_speech <> all($3::text[])
     group by x.sense_id)
  select c.sense_id as "senseId", c.affix_id as "affixId", c.form, c.kind,
         c.position, p.weight, coalesce(e.selects, '{}'::text[]) as selects,
         p.produces
    from chosen c
    join produced p on p.sense_id = c.sense_id
    left join selected e on e.sense_id = c.sense_id
   order by p.weight desc, c.position, c.affix_id`;

// $1 is the language, $2 the parts of speech a sense selects, $3 the most rows.
/** The first roots, in form order, a sense may attach to. */
export const BASES_SQL = `
  select distinct r.id as "morphemeId", r.form
    from morphemes r
    join words w
      on w.language = r.language and lower(w.lemma) = r.form
     and w.part_of_speech = any($2::text[])
   where r.language = $1 and r.kind = 'root' and r.form ~ '^[a-z]+$'
   order by r.form, r.id
   limit $3`;

// $1 is the survey, $2 the forms; a form already present keeps its parts.
/** Adds the forms the survey lacks and returns the ones it added. */
export const CANDIDATES_SQL = `
  insert into candidates (survey_id, form)
  select $1, form from unnest($2::text[]) as f(form)
  on conflict on constraint candidates_survey_form do nothing
  returning id, form`;

// A part names a root or an affix, so one of $3 and $4 is null.
/** Adds the parts of candidates just created, in word order. */
export const PARTS_SQL = `
  insert into candidate_parts (candidate_id, position, root_id, affix_id, sense_id)
  select * from unnest($1::uuid[], $2::smallint[], $3::uuid[], $4::uuid[], $5::uuid[])`;

// $1 is the survey, $2 the language; a word occupies only a form spelled exactly as its lemma.
/** Links candidates to the words spelled as them. */
export const OCCUPANCIES_SQL = `
  insert into occupancies (candidate_id, word_id)
  select c.id, w.id
    from candidates c
    join words w on w.lemma = c.form and w.language = $2
   where c.survey_id = $1
  on conflict on constraint occupancies_candidate_word do nothing
  returning id`;

// $1 is the survey; a gap is a candidate no word occupies.
/** Counts the candidates a word occupies and those left a gap. */
export const OCCUPANCY_COUNTS_SQL = `
  select count(*) filter (where exists (
           select 1 from occupancies o where o.candidate_id = c.id))::int as occupied,
         count(*) filter (where not exists (
           select 1 from occupancies o where o.candidate_id = c.id))::int as gap
    from candidates c
   where c.survey_id = $1`;
