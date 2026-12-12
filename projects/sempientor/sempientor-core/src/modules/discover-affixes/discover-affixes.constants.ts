import { z } from "zod";

// 🔐 Private Constants

/** A word the scan reads: letters only, in lower case, so no phrase, hyphenated form or name. */
const SCANNED_LEMMA = "lemma ~ '^[[:alpha:]]+$' and lemma = lower(lemma)";

// 🔑 Public Constants

/** What a discovery run is told; each field defaults. */
export const discoverAffixesInputSchema = z.object({
  language: z.string().min(1).default("en"),
  minimumAffixLength: z.int().positive().default(2),
  minimumStemLength: z.int().positive().default(2),
  minimumWords: z.int().positive().default(2),
});

/** Turns JIT off for the run's connection, then makes the temporary tables a run counts into; they last the run's connection, so every chunk's transaction sees them. */
export const CREATE_WORKING_TABLES = [
  "set jit = off",
  "drop table if exists pg_temp.discovery_lemmas, pg_temp.discovered_affixes",
  "create temporary table discovery_lemmas (lemma text not null)",
  `create temporary table discovered_affixes (
     form text not null,
     kind text not null,
     word_count bigint not null,
     primary key (kind, form)
   )`,
] as const;

/** Drops the working tables when the run ends, so a pooled connection carries none into the next. */
export const DROP_WORKING_TABLES =
  "drop table if exists pg_temp.discovery_lemmas, pg_temp.discovered_affixes";

/** Gives the connection back its default, since JIT compiling these statements costs more than running them. */
export const RESET_JIT = "reset jit";

/** Gives the planner the size of the scan list. */
export const ANALYZE_LEMMAS = "analyze discovery_lemmas";

/** Gives the planner the size of the affixes just written, which no background analyze has seen: without it the link statements pick a plan that runs for minutes. */
export const ANALYZE_AFFIXES = [
  "analyze discovered_affixes",
  "analyze affixes",
] as const;

/** Fills the scan list with each distinct word of the language that the scan reads. */
export const FILL_LEMMAS = `insert into discovery_lemmas (lemma)
  select distinct lemma from words where language = $1 and ${SCANNED_LEMMA}`;

/** The first letters of the scanned words, one batch of prefixes each. */
export const FIRST_LETTERS =
  "select distinct left(lemma, 1) as letter from discovery_lemmas order by 1";

/** The last letters of the scanned words, one batch of suffixes each. */
export const LAST_LETTERS =
  "select distinct right(lemma, 1) as letter from discovery_lemmas order by 1";

/** Counts the prefixes of the words that begin with `$4`, keeping those at least `$3` words share. */
export const COUNT_PREFIXES = `insert into discovered_affixes (form, kind, word_count)
  select left(l.lemma, s.size), 'prefix', count(*)
    from discovery_lemmas l
   cross join lateral generate_series($1::int, length(l.lemma) - $2::int) as s(size)
   where left(l.lemma, 1) = $4
   group by 1
  having count(*) >= $3`;

/** Counts the suffixes of the words that end with `$4`, keeping those at least `$3` words share. */
export const COUNT_SUFFIXES = `insert into discovered_affixes (form, kind, word_count)
  select right(l.lemma, s.size), 'suffix', count(*)
    from discovery_lemmas l
   cross join lateral generate_series($1::int, length(l.lemma) - $2::int) as s(size)
   where right(l.lemma, 1) = $4
   group by 1
  having count(*) >= $3`;

/** Writes each counted affix, keeping the id and timestamps of an affix whose count did not change. */
export const UPSERT_AFFIXES = `insert into affixes (language, form, kind, word_count)
  select $1, d.form, d.kind::affix_kind, d.word_count
    from discovered_affixes d
   order by d.kind, d.form
  on conflict (language, form, kind) do update
    set word_count = excluded.word_count, updated_at = now()
  where affixes.word_count is distinct from excluded.word_count`;

/**
 * Deletes the affixes of the language the count no longer finds, and says how
 * many, except those Wiktionary declares or an induced sense belongs to: they
 * keep their row and id, so neither the morphemize bridge's id guard nor days
 * of paid sense induction is lost.
 */
export const DELETE_STALE_AFFIXES = `with removed as (
    delete from affixes a
     where a.language = $1
       and not a.attested
       and not exists (select 1 from morpheme_senses s where s.morpheme_id = a.id)
       and not exists (
         select 1 from discovered_affixes d
          where d.kind = a.kind::text and d.form = a.form)
    returning 1)
  select count(*)::int as count from removed`;

/**
 * Recomputes the word count of each affix that survives below the minimums:
 * the distinct words that really bear it with a stem of at least `$2` letters.
 */
export const RECOUNT_KEPT_AFFIXES = `with kept as (
    select a.id, a.form, a.kind::text as kind from affixes a
     where a.language = $1
       and not exists (
         select 1 from discovered_affixes d
          where d.kind = a.kind::text and d.form = a.form)),
  counted as (
    select id, count(*) as count from (
      select k.id
        from discovery_lemmas l
       cross join lateral generate_series(1, length(l.lemma) - $2::int) as s(size)
        join kept k on k.kind = 'prefix' and k.form = left(l.lemma, s.size)
      union all
      select k.id
        from discovery_lemmas l
       cross join lateral generate_series(1, length(l.lemma) - $2::int) as s(size)
        join kept k on k.kind = 'suffix' and k.form = right(l.lemma, s.size)
    ) matches
     group by id)
  update affixes a
     set word_count = coalesce(c.count, 0), updated_at = now()
    from kept k left join counted c on c.id = k.id
   where a.id = k.id and a.word_count is distinct from coalesce(c.count, 0)`;

/**
 * Sets each affix's attestation to whether a morpheme or a dictionary entry of
 * its kind declares it. shortcut: the morpheme source goes once morphemes stop
 * holding affixes; the dictionary entries alone then declare them.
 */
export const SET_ATTESTED = `with declared as (
    select m.form, m.kind::text as kind from morphemes m
     where m.language = $1 and m.kind in ('prefix', 'suffix')
    union
    select trim(both '-' from w.lemma), w.part_of_speech from words w
     where w.language = $1 and w.part_of_speech in ('prefix', 'suffix'))
  update affixes a
     set attested = exists (
           select 1 from declared d where d.form = a.form and d.kind = a.kind::text),
         updated_at = now()
   where a.language = $1
     and a.attested is distinct from exists (
           select 1 from declared d where d.form = a.form and d.kind = a.kind::text)`;

/**
 * Deletes the links of an affix no longer discovered, and those whose stem is
 * shorter than `$2` letters. Only discovery writes `word_affixes`, and only for
 * scanned words, so no link to an ineligible word needs checking for.
 */
export const DELETE_STALE_LINKS = `delete from word_affixes wa
  using affixes a
  where wa.affix_id = a.id and a.language = $1
    and (
      length(wa.stem) < $2
      or not exists (
        select 1 from discovered_affixes d
         where d.kind = a.kind::text and d.form = a.form))`;

/** Links each word that begins with `$4` to its prefixes, and to the word spelled as the stem; says how many links it wrote or changed. */
export const LINK_PREFIXES = `with linked as (
    insert into word_affixes (word_id, affix_id, stem, stem_word_id)
    select w.id, a.id, substr(w.lemma, s.size + 1),
           (select sw.id from words sw
             where sw.language = w.language and sw.lemma = substr(w.lemma, s.size + 1)
             order by sw.part_of_speech, sw.etymology_number limit 1)
      from discovery_lemmas l
      join words w on w.language = $1 and w.lemma = l.lemma
     cross join lateral generate_series($2::int, length(l.lemma) - $3::int) as s(size)
      join discovered_affixes d on d.kind = 'prefix' and d.form = left(l.lemma, s.size)
      join affixes a on a.language = w.language and a.kind = 'prefix' and a.form = d.form
     where left(l.lemma, 1) = $4
     order by w.lemma, w.part_of_speech, w.etymology_number, s.size
    on conflict (word_id, affix_id) do update
      set stem = excluded.stem, stem_word_id = excluded.stem_word_id, updated_at = now()
    where (word_affixes.stem, word_affixes.stem_word_id)
          is distinct from (excluded.stem, excluded.stem_word_id)
    returning 1)
  select count(*)::int as count from linked`;

/** Links each word that ends with `$4` to its suffixes, and to the word spelled as the stem; says how many links it wrote or changed. */
export const LINK_SUFFIXES = `with linked as (
    insert into word_affixes (word_id, affix_id, stem, stem_word_id)
    select w.id, a.id, left(w.lemma, length(w.lemma) - s.size),
           (select sw.id from words sw
             where sw.language = w.language and sw.lemma = left(w.lemma, length(w.lemma) - s.size)
             order by sw.part_of_speech, sw.etymology_number limit 1)
      from discovery_lemmas l
      join words w on w.language = $1 and w.lemma = l.lemma
     cross join lateral generate_series($2::int, length(l.lemma) - $3::int) as s(size)
      join discovered_affixes d on d.kind = 'suffix' and d.form = right(l.lemma, s.size)
      join affixes a on a.language = w.language and a.kind = 'suffix' and a.form = d.form
     where right(l.lemma, 1) = $4
     order by w.lemma, w.part_of_speech, w.etymology_number, s.size
    on conflict (word_id, affix_id) do update
      set stem = excluded.stem, stem_word_id = excluded.stem_word_id, updated_at = now()
    where (word_affixes.stem, word_affixes.stem_word_id)
          is distinct from (excluded.stem, excluded.stem_word_id)
    returning 1)
  select count(*)::int as count from linked`;

/** What a run reports when the language holds no affix at all. */
export const NO_AFFIXES = {
  affixes: 0,
  attested: 0,
  linkedStems: 0,
  links: 0,
  prefixes: 0,
  suffixes: 0,
  words: 0,
};

/** What the language has stored once a run is done. */
export const COUNT_STORED = `select
    (select count(*)::int from discovery_lemmas) as words,
    count(*)::int as affixes,
    count(*) filter (where kind = 'prefix')::int as prefixes,
    count(*) filter (where kind = 'suffix')::int as suffixes,
    count(*) filter (where attested)::int as attested,
    (select count(*)::int from word_affixes wa join affixes x on x.id = wa.affix_id
      where x.language = $1) as links,
    (select count(wa.stem_word_id)::int from word_affixes wa join affixes x on x.id = wa.affix_id
      where x.language = $1) as "linkedStems"
  from affixes where language = $1`;
