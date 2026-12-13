import { z } from "zod";

// 🔐 Private Constants

// 🔑 Public Constants

/** A survey and the readings to rescore; no readings means every reading of the survey. */
export const rescoreInputSchema = z.tuple([
  z.uuid(),
  z.array(z.uuid()).optional(),
]);

/** The weight of each component in a score; they sum to one. */
export const SCORE_WEIGHTS = {
  familiarity: 0.2,
  judge: 0.4,
  productivity: 0.2,
  typicality: 0.2,
} as const;

/** Affixed words of the base's part of speech at which productivity saturates. */
export const PRODUCTIVITY_SATURATION = 1000;

/** Corpus occurrences at which a base word counts as fully familiar. */
export const FAMILIARITY_SATURATION = 100_000;

/** Senses of a base word at which it counts as fully familiar without a corpus. */
export const SENSE_COUNT_SATURATION = 30;

// $1 is the survey, $2 the reading ids or null for every reading, $3 the productivity
// saturation, $4 the corpus saturation, $5 the sense count saturation, $6 to $9 the weights
// of productivity, typicality, familiarity and judge. A reading with no affix or no root
// keeps zero for the component it lacks.
/** Recomputes every component and the score of the readings, in one statement. */
export const RESCORE_SQL = `
  with readings as (
    select c.id, c.judge_rating
      from coinage_readings c
     where c.survey_id = $1
       and ($2::uuid[] is null or c.id = any($2::uuid[]))),
  parts as (
    select p.coinage_id, p.morpheme_id, p.sense_id, f.kind::text as kind,
           f.form, f.language
      from coinage_reading_parts p
      join readings r on r.id = p.coinage_id
      join morpheme_forms f on f.id = p.morpheme_id),
  bases as (
    select distinct coinage_id, language, form from parts where kind = 'root'),
  base_speech as (
    select distinct b.coinage_id, w.part_of_speech
      from bases b
      join words w on w.language = b.language and w.lemma = b.form),
  affix_scores as (
    select a.coinage_id,
           least(1, greatest(0, ln(1 + coalesce((
             select max(m.word_count)
               from morpheme_speech_parts m
               join base_speech s
                 on s.coinage_id = a.coinage_id
                and s.part_of_speech = m.part_of_speech
              where m.morpheme_id = a.morpheme_id), 0)::float8)
             / ln(1 + $3::float8))) as productivity,
           least(1, greatest(0, coalesce(
             (select count(*)::float8 from morpheme_sense_members x
               where x.sense_id = a.sense_id)
             / nullif((select count(*)::float8
                         from morpheme_sense_members x
                         join morpheme_senses s on s.id = x.sense_id
                        where s.morpheme_id = a.morpheme_id), 0), 0))) as typicality
      from parts a
     where a.kind in ('prefix', 'suffix')),
  affix_means as (
    select coinage_id, avg(productivity) as productivity,
           avg(typicality) as typicality
      from affix_scores
     group by coinage_id),
  base_familiarity as (
    select b.coinage_id,
           least(1, greatest(0, case
             when exists (select 1 from corpus_frequencies f
                           where f.language = b.language)
             then ln(1 + coalesce((
                    select max(f.occurrences) from corpus_frequencies f
                     where f.language = b.language and lower(f.word) = b.form),
                    0)::float8) / ln(1 + $4::float8)
             else ln(1 + (
                    select count(*) from senses s
                      join words w on w.id = s.word_id
                     where w.language = b.language and w.lemma = b.form)::float8)
                  / ln(1 + $5::float8)
           end)) as familiarity
      from bases b),
  scored as (
    select r.id as coinage_id,
           coalesce(am.productivity, 0) as productivity,
           coalesce(am.typicality, 0) as typicality,
           coalesce(bf.familiarity, 0) as familiarity,
           r.judge_rating
      from readings r
      left join affix_means am on am.coinage_id = r.id
      left join base_familiarity bf on bf.coinage_id = r.id)
  update coinage_readings c
     set productivity = s.productivity,
         typicality = s.typicality,
         familiarity = s.familiarity,
         score = least(1, greatest(0,
           $6::float8 * s.productivity + $7::float8 * s.typicality
           + $8::float8 * s.familiarity + $9::float8 * s.judge_rating)),
         updated_at = now()
    from scored s
   where c.id = s.coinage_id`;
