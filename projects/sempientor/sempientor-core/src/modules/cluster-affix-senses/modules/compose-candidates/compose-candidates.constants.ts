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
// composable kinds. A base counts only from a word of exactly an affix and a root.
/** Affix senses with members, heaviest first, and their parts of speech. */
export const SENSES_SQL = `
  select s.id as "senseId", s.affix_id as "morphemeId", e.form,
         e.kind::text as kind, s.position, count(t.id)::int as weight,
         array(
           select distinct bw.part_of_speech
             from morpheme_sense_members x
             join word_affixes xa on xa.id = x.word_affix_id
             join morphemizations xz on xz.word_id = xa.word_id
             join morphemization_parts p
               on p.morphemization_id = xz.id and p.morpheme_id = xa.affix_id
             join morphemization_parts q
               on q.morphemization_id = p.morphemization_id and q.id <> p.id
             join morphemes r on r.id = q.morpheme_id and r.kind = 'root'
             join words bw
               on bw.language = e.language and lower(bw.lemma) = r.form
              and bw.part_of_speech <> all($3::text[])
            where x.sense_id = s.id
              and not exists (
                select 1 from morphemization_parts c
                 where c.morphemization_id = p.morphemization_id
                   and c.id not in (p.id, q.id))
            order by 1) as selects,
         array(
           select distinct w.part_of_speech
             from morpheme_sense_members x
             join word_affixes xa on xa.id = x.word_affix_id
             join words w on w.id = xa.word_id
            where x.sense_id = s.id
            order by 1) as produces
    from morpheme_senses s
    join morphemes e on e.id = s.affix_id
    join morpheme_sense_members t on t.sense_id = s.id
   where e.language = $1
     and e.kind::text = any($4::text[])
     and ($2::text is null or e.form = $2)
   group by s.id, e.id
   order by weight desc, s.position, s.affix_id`;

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

/** Adds the parts of candidates just created, in word order. */
export const PARTS_SQL = `
  insert into candidate_parts (candidate_id, position, morpheme_id, sense_id)
  select * from unnest($1::uuid[], $2::smallint[], $3::uuid[], $4::uuid[])`;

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
