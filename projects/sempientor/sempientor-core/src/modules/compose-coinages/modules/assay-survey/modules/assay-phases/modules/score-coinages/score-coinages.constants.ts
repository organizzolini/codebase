import { z } from "zod";

// 🔐 Private Constants

// 🔑 Public Constants

/** A survey's readings to rescore; none given means all. */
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

/** Affixed words at which productivity saturates, kept apart from ranking's. */
export const PRODUCTIVITY_SATURATION = 1000;

/** Corpus occurrences at which a base word counts as fully familiar. */
export const FAMILIARITY_SATURATION = 100_000;

/** Senses at which a base counts as familiar without a corpus. */
export const SENSE_COUNT_SATURATION = 30;

// $1 survey; $2 reading ids or null for all; $3 to $5 the saturations; $6 to $9 the weights
// of productivity, typicality, familiarity and judge. A missing affix or root scores zero.
/** Recomputes every component and the score of the readings, in one statement. */
export const RESCORE_SQL = `
  with readings as (
    select c.id, c.judge_rating
      from coinages c
     where c.survey_id = $1
       and ($2::uuid[] is null or c.id = any($2::uuid[]))),
  parts as (
    select p.coinage_id, p.morpheme_id, p.sense_id, f.kind::text as kind,
           f.form, f.language
      from coinage_parts p
      join readings r on r.id = p.coinage_id
      join morphemes f on f.id = p.morpheme_id),
  bases as (
    select distinct coinage_id, language, form from parts where kind = 'root'),
  base_speech as (
    select distinct b.coinage_id, w.part_of_speech
      from bases b
      join words w on w.language = b.language and w.lemma = b.form),
  affix_words as (
    select a.coinage_id, a.morpheme_id, max(m.word_count) as word_count
      from parts a
      join base_speech s on s.coinage_id = a.coinage_id
      join morpheme_speech_parts m
        on m.morpheme_id = a.morpheme_id
       and m.part_of_speech = s.part_of_speech
     group by a.coinage_id, a.morpheme_id),
  affix_scores as (
    select a.coinage_id,
           least(1, greatest(0, ln(1 + coalesce(w.word_count, 0)::float8)
             / ln(1 + $3::float8))) as productivity,
           least(1, greatest(0, coalesce(
             (select count(*)::float8 from morpheme_sense_members x
               where x.sense_id = a.sense_id)
             / nullif((select count(*)::float8
                         from morpheme_sense_members x
                         join morpheme_senses s on s.id = x.sense_id
                        where s.morpheme_id = a.morpheme_id), 0), 0))) as typicality
      from parts a
      left join affix_words w
        on w.coinage_id = a.coinage_id and w.morpheme_id = a.morpheme_id
     where a.kind in ('prefix', 'suffix')),
  affix_means as (
    select coinage_id, avg(productivity) as productivity,
           avg(typicality) as typicality
      from affix_scores
     group by coinage_id),
  base_languages as (
    select distinct language, form from bases),
  corpus_languages as (
    select distinct f.language
      from corpus_frequencies f
     where f.language in (select language from base_languages)),
  corpus_counts as (
    select b.language, b.form, max(f.occurrences) as occurrences
      from base_languages b
      join corpus_frequencies f
        on f.language = b.language and lower(f.word) = b.form
     group by b.language, b.form),
  sense_counts as (
    select b.language, b.form, count(*)::float8 as senses
      from base_languages b
      join words w on w.language = b.language and w.lemma = b.form
      join senses s on s.word_id = w.id
     group by b.language, b.form),
  base_familiarity as (
    select b.coinage_id,
           least(1, greatest(0, case
             when cl.language is not null
               then ln(1 + coalesce(cc.occurrences, 0)::float8) / ln(1 + $4::float8)
             else ln(1 + coalesce(sc.senses, 0)) / ln(1 + $5::float8)
           end)) as familiarity
      from bases b
      left join corpus_languages cl on cl.language = b.language
      left join corpus_counts cc on cc.language = b.language and cc.form = b.form
      left join sense_counts sc on sc.language = b.language and sc.form = b.form),
  scored as (
    select r.id as coinage_id,
           coalesce(am.productivity, 0) as productivity,
           coalesce(am.typicality, 0) as typicality,
           coalesce(bf.familiarity, 0) as familiarity,
           r.judge_rating
      from readings r
      left join affix_means am on am.coinage_id = r.id
      left join base_familiarity bf on bf.coinage_id = r.id)
  update coinages c
     set productivity = s.productivity,
         typicality = s.typicality,
         familiarity = s.familiarity,
         score = least(1, greatest(0,
           $6::float8 * s.productivity + $7::float8 * s.typicality
           + $8::float8 * s.familiarity + $9::float8 * s.judge_rating)),
         updated_at = now()
    from scored s
   where c.id = s.coinage_id`;
