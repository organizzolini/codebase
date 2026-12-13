import { z } from "zod";

// 🔐 Private Constants

/** How many affixes, the ones with most words, a run's summary names. */
const TOP_AFFIX_COUNT = 10;

/** How many words one page of the split search reads. */
const SPLIT_PAGE_SIZE = 5000;

/** Lower-case letters only: no phrase, hyphenated form or name. */
const SCANNED_LEMMA = "lemma ~ '^[[:alpha:]]+$' and lemma = lower(lemma)";

// 🔑 Public Constants

/** What a discovery run is told; each field defaults. */
export const discoverAffixesInputSchema = z.object({
  language: z.string().min(1).default("en"),
  minimumAffixLength: z.int().positive().default(2),
  minimumStemLength: z.int().positive().default(2),
  minimumWords: z.int().positive().default(2),
});

/** Turns JIT off, then makes temporary tables lasting the run's connection. */
export const CREATE_WORKING_TABLES = [
  "set jit = off",
  "drop table if exists pg_temp.discovery_lemmas, pg_temp.discovered_affixes, pg_temp.wiktionary_affixes, pg_temp.split_affixes, pg_temp.real_splits",
  "create temporary table discovery_lemmas (lemma text not null)",
  `create temporary table discovered_affixes (
     form text not null,
     kind text not null,
     word_count bigint not null,
     primary key (kind, form)
   )`,
  `create temporary table wiktionary_affixes (
     form text not null,
     kind text not null,
     primary key (kind, form)
   )`,
  `create temporary table split_affixes (
     form text not null,
     kind text not null,
     primary key (kind, form)
   )`,
  `create temporary table real_splits (
     word_id uuid not null,
     kind text not null,
     form text not null,
     letter text not null,
     stem_lemma text not null,
     primary key (word_id, kind, form)
   )`,
] as const;

/** Drops the working tables so a pooled connection keeps none. */
export const DROP_WORKING_TABLES =
  "drop table if exists pg_temp.discovery_lemmas, pg_temp.discovered_affixes, pg_temp.wiktionary_affixes, pg_temp.split_affixes, pg_temp.real_splits";

/** Restores the connection's JIT default. */
export const RESET_JIT = "reset jit";

/** Gives the planner the size of the scan list. */
export const ANALYZE_LEMMAS = "analyze discovery_lemmas";

/** Gives the planner fresh sizes; without them link statements crawl. */
export const ANALYZE_AFFIXES = [
  "analyze discovered_affixes",
  "analyze affixes",
] as const;

/** Fills the scan list with the language's distinct scanned words. */
export const FILL_LEMMAS = `insert into discovery_lemmas (lemma)
  select distinct lemma from words where language = $1 and ${SCANNED_LEMMA}`;

/** The first letters of the scanned words, one batch of prefixes each. */
export const FIRST_LETTERS =
  "select distinct left(lemma, 1) as letter from discovery_lemmas order by 1";

/** The last letters of the scanned words, one batch of suffixes each. */
export const LAST_LETTERS =
  "select distinct right(lemma, 1) as letter from discovery_lemmas order by 1";

/** Counts prefixes of words beginning `$4` that `$3` or more share. */
export const COUNT_PREFIXES = `insert into discovered_affixes (form, kind, word_count)
  select left(l.lemma, s.size), 'prefix', count(*)
    from discovery_lemmas l
   cross join lateral generate_series($1::int, length(l.lemma) - $2::int) as s(size)
   where left(l.lemma, 1) = $4
   group by 1
  having count(*) >= $3`;

/** Counts suffixes of words ending `$4` that `$3` or more share. */
export const COUNT_SUFFIXES = `insert into discovered_affixes (form, kind, word_count)
  select right(l.lemma, s.size), 'suffix', count(*)
    from discovery_lemmas l
   cross join lateral generate_series($1::int, length(l.lemma) - $2::int) as s(size)
   where right(l.lemma, 1) = $4
   group by 1
  having count(*) >= $3`;

/** Writes counted affixes, keeping the id of one whose count held. */
export const UPSERT_AFFIXES = `insert into affixes (language, form, kind, word_count)
  select $1, d.form, d.kind::affix_kind, d.word_count
    from discovered_affixes d
   order by d.kind, d.form
  on conflict (language, form, kind) do update
    set word_count = excluded.word_count, updated_at = now()
  where affixes.word_count is distinct from excluded.word_count`;

/** Deletes undiscovered affixes, except attested, sense-bearing or composed-from ones; counts them. */
export const DELETE_STALE_AFFIXES = `with removed as (
    delete from affixes a
     where a.language = $1
       and not a.attested
       and not exists (select 1 from morpheme_senses s where s.affix_id = a.id)
       and not exists (select 1 from candidate_parts p where p.affix_id = a.id)
       and not exists (
         select 1 from discovered_affixes d
          where d.kind = a.kind::text and d.form = a.form)
    returning 1)
  select count(*)::int as count from removed`;

/** Recounts kept affixes: distinct words bearing them, stem at least `$2`. */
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

/** Attests affixes a morphemization part or a Wiktionary entry declares. */
export const SET_ATTESTED = `with declared as (
    select a.form, a.kind::text as kind from affixes a
      join morphemization_parts p on p.affix_id = a.id
     where a.language = $1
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

/** Deletes links of undiscovered affixes or short stems; only discovery writes them. */
export const DELETE_STALE_LINKS = `delete from word_affixes wa
  using affixes a
  where wa.affix_id = a.id and a.language = $1
    and (
      length(wa.stem) < $2
      or not exists (
        select 1 from discovered_affixes d
         where d.kind = a.kind::text and d.form = a.form))`;

/** Links words beginning `$4` to prefixes and stem words; counts links. */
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

/** Links words ending `$4` to suffixes and stem words; counts links. */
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

/** Fills the declared affixes: a Wiktionary morpheme or an affix entry names each. */
export const FILL_WIKTIONARY_AFFIXES = `insert into wiktionary_affixes (kind, form)
  select kind::text, form from morpheme_forms
   where language = $1 and in_wiktionary and kind in ('prefix', 'suffix')
  union
  select w.part_of_speech, trim(both '-' from w.lemma) from words w
   where w.language = $1 and w.part_of_speech in ('prefix', 'suffix')
     and trim(both '-' from w.lemma) ~ '^[[:alpha:]]+$'`;

/** Fills the affixes a split may use: counted ones of two letters or more, and declared ones of any length. */
export const FILL_SPLIT_AFFIXES = `insert into split_affixes (kind, form)
  select kind, form from discovered_affixes where length(form) > 1
  union
  select kind, form from wiktionary_affixes`;

/** The next page of words beginning `$2`, after the word `$3` and `$4`. */
export const NEXT_PREFIX_WORDS = `select w.id, w.lemma
  from words w join discovery_lemmas l on l.lemma = w.lemma
 where w.language = $1 and left(w.lemma, 1) = $2 and (w.lemma, w.id) > ($3, $4::uuid)
 order by w.lemma, w.id limit ${SPLIT_PAGE_SIZE}`;

/** The next page of words ending `$2`, after the word `$3` and `$4`. */
export const NEXT_SUFFIX_WORDS = `select w.id, w.lemma
  from words w join discovery_lemmas l on l.lemma = w.lemma
 where w.language = $1 and right(w.lemma, 1) = $2 and (w.lemma, w.id) > ($3, $4::uuid)
 order by w.lemma, w.id limit ${SPLIT_PAGE_SIZE}`;

/** Every prefix the words `$1` and `$2` may begin with, a stem of `$3` letters or more left. */
export const PREFIX_CANDIDATES = `select w.id as "wordId", w.lemma, left(w.lemma, s.size) as form,
         substr(w.lemma, s.size + 1) as stem
    from unnest($1::uuid[], $2::text[]) as w(id, lemma)
   cross join lateral generate_series(1, length(w.lemma) - $3::int) as s(size)
    join split_affixes a on a.kind = 'prefix' and a.form = left(w.lemma, s.size)`;

/** Every suffix the words `$1` and `$2` may end with, a stem of `$3` letters or more left. */
export const SUFFIX_CANDIDATES = `select w.id as "wordId", w.lemma, right(w.lemma, s.size) as form,
         left(w.lemma, length(w.lemma) - s.size) as stem
    from unnest($1::uuid[], $2::text[]) as w(id, lemma)
   cross join lateral generate_series(1, length(w.lemma) - $3::int) as s(size)
    join split_affixes a on a.kind = 'suffix' and a.form = right(w.lemma, s.size)`;

/** Which of the stems `$1` are scanned words. */
export const WORDS_AMONG = `select lemma from discovery_lemmas where lemma = any($1::text[])`;

/** The letters of the real splits of kind `$1`, one chunk each. */
export const SPLIT_LETTERS =
  "select distinct letter from real_splits where kind = $1 order by 1";

/** Records real splits: `$1` words, `$3` forms and `$4` stem words, each of kind `$2` and ending `$5`. */
export const RECORD_REAL_SPLITS = `insert into real_splits (word_id, kind, form, letter, stem_lemma)
  select r.word_id, $2, r.form, $5, r.stem_lemma
    from unnest($1::uuid[], $3::text[], $4::text[]) as r(word_id, form, stem_lemma)
  on conflict do nothing`;

// The threshold counts distinct lemmas; `word_count` counts word rows, one per real split.
/** Forgets an undeclared affix's splits when fewer than `$1` lemmas share it. */
export const DELETE_THIN_SPLITS = `delete from real_splits r
  where (r.kind, r.form) in (
    select s.kind, s.form from real_splits s join words w on w.id = s.word_id
     group by s.kind, s.form having count(distinct w.lemma) < $1::int)
    and not exists (
      select 1 from wiktionary_affixes d where d.kind = r.kind and d.form = r.form)`;

/** Stores the affixes of the chunk (`$2` kind, `$3` letter), marking declared ones. */
export const UPSERT_SPLIT_AFFIXES = `insert into morpheme_forms (language, form, kind, in_wiktionary)
  select $1, r.form, r.kind::morpheme_kind,
         exists (select 1 from wiktionary_affixes d where d.kind = r.kind and d.form = r.form)
    from (select distinct kind, form from real_splits where kind = $2 and letter = $3) r
   order by r.form
  on conflict (language, kind, form) do update
    set in_wiktionary = true, updated_at = now()
  where not morpheme_forms.in_wiktionary and excluded.in_wiktionary`;

/** Stores the stem words of the chunk as roots, never changing one that exists. */
export const UPSERT_SPLIT_ROOTS = `insert into morpheme_forms (language, form, kind, word_id)
  select $1, r.stem_lemma, 'root'::morpheme_kind,
         (select sw.id from words sw where sw.language = $1 and sw.lemma = r.stem_lemma
           order by sw.part_of_speech, sw.etymology_number limit 1)
    from (select distinct stem_lemma from real_splits where kind = $2 and letter = $3) r
   order by r.stem_lemma
  on conflict (language, kind, form) do update
    set word_id = excluded.word_id, updated_at = now()
  where morpheme_forms.word_id is null`;

/** Writes a split for each real split of the chunk whose word has no split with that affix at that edge. */
export const WRITE_SPLITS = `with pending as (
    select r.word_id, r.kind, f.id as affix_id, rf.id as root_id,
           row_number() over (partition by r.word_id order by r.form) as ordinal
      from real_splits r
      join morpheme_forms f on f.language = $1 and f.kind = r.kind::morpheme_kind and f.form = r.form
      join morpheme_forms rf on rf.language = $1 and rf.kind = 'root' and rf.form = r.stem_lemma
     where r.kind = $2 and r.letter = $3
       and not exists (
         select 1 from word_morphemes e
          where e.word_id = r.word_id and e.morpheme_id = f.id
            and e.position = case r.kind when 'prefix' then 0 else (
              select max(x.position) from word_morphemes x
               where x.word_id = e.word_id and x.split = e.split) end)),
  numbered as (
    select p.word_id, p.kind, p.affix_id, p.root_id,
           coalesce((select max(m.split) from word_morphemes m where m.word_id = p.word_id), 0)
             + p.ordinal as split
      from pending p)
  insert into word_morphemes (word_id, split, position, morpheme_id)
  select n.word_id, n.split, v.position, v.morpheme_id
    from numbered n
   cross join lateral (values
     (0, case n.kind when 'prefix' then n.affix_id else n.root_id end),
     (1, case n.kind when 'prefix' then n.root_id else n.affix_id end)
   ) as v(position, morpheme_id)
   order by n.word_id, n.split, v.position`;

/** Sets each affix's word count to its number of real splits. */
export const COUNT_SPLIT_WORDS = `update morpheme_forms f
     set word_count = c.count, updated_at = now()
    from (select g.id, count(r.word_id) as count
            from morpheme_forms g
            left join real_splits r on r.kind = g.kind::text and r.form = g.form
           where g.language = $1 and g.kind in ('prefix', 'suffix')
           group by g.id) c
   where f.id = c.id and f.word_count is distinct from c.count`;

/** Writes, per affix and part of speech, the number of real splits of such words. */
export const UPSERT_SPEECH_PARTS = `insert into morpheme_speech_parts (morpheme_id, part_of_speech, word_count)
  select f.id, w.part_of_speech, count(*)
    from real_splits r
    join words w on w.id = r.word_id
    join morpheme_forms f on f.language = $1 and f.kind = r.kind::morpheme_kind and f.form = r.form
   group by f.id, w.part_of_speech
   order by f.id, w.part_of_speech
  on conflict (morpheme_id, part_of_speech) do update
    set word_count = excluded.word_count, updated_at = now()
  where morpheme_speech_parts.word_count is distinct from excluded.word_count`;

/** Deletes part-of-speech counts no real split supports. */
export const DELETE_STALE_SPEECH_PARTS = `delete from morpheme_speech_parts s
  using morpheme_forms f
  where f.id = s.morpheme_id and f.language = $1
    and not exists (
      select 1 from real_splits r join words w on w.id = r.word_id
       where r.kind = f.kind::text and r.form = f.form and w.part_of_speech = s.part_of_speech)`;

/** Deletes discovered splits, those Wiktionary does not list, whose affix is no longer a real split of the word. */
export const DELETE_STALE_SPLITS = `delete from word_morphemes d
  using words w
  where w.id = d.word_id and w.language = $1 and not d.in_wiktionary
    and not exists (
      select 1 from word_morphemes a
        join morpheme_forms f on f.id = a.morpheme_id
        join real_splits r on r.word_id = a.word_id and r.kind = f.kind::text and r.form = f.form
       where a.word_id = d.word_id and a.split = d.split)`;

/** Deletes undeclared affixes no split, sense or coinage still uses. */
export const DELETE_UNUSED_SPLIT_AFFIXES = `delete from morpheme_forms f
  where f.language = $1 and f.kind in ('prefix', 'suffix') and not f.in_wiktionary
    and not exists (select 1 from word_morphemes m where m.morpheme_id = f.id)
    and not exists (select 1 from morpheme_senses s where s.morpheme_id = f.id)
    and not exists (select 1 from coinage_reading_parts p where p.morpheme_id = f.id)`;

/** What a run reports when the language holds no affix at all. */
export const NO_AFFIXES = {
  affixes: 0,
  attested: 0,
  linkedStems: 0,
  links: 0,
  prefixes: 0,
  suffixes: 0,
  topAffixes: [],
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
      where x.language = $1) as "linkedStems",
    (select coalesce(json_agg(t order by t."wordCount" desc, t.form, t.kind), '[]'::json)
       from (select form, kind::text as kind, word_count::int as "wordCount", attested
               from affixes where language = $1
              order by word_count desc, form, kind limit ${TOP_AFFIX_COUNT}) t) as "topAffixes"
  from affixes where language = $1`;
