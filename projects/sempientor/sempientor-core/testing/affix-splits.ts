import type { DataSource } from "@codebase/sempientor-db";

/** The words that spell `$1` at the `$2` edge, with the stem each leaves. */
const FOUND = `
  select w.id as word_id, w.language,
         case when $2 = 'prefix' then substr(w.lemma, length($1) + 1)
              else left(w.lemma, length(w.lemma) - length($1)) end as stem
    from words w
   where w.part_of_speech not in ('prefix', 'suffix')
     and length(w.lemma) > length($1) + 1
     and case when $2 = 'prefix' then starts_with(w.lemma, $1)
              else right(w.lemma, length($1)) = $1 end`;

/** Stores the affix, counting the words that spell it. */
const STORE_AFFIX = `
  insert into morphemes (language, form, kind, word_count)
  select 'en', $1, $2::morpheme_kind, count(*) from (${FOUND}) f
  on conflict (language, kind, form) do update set word_count = excluded.word_count`;

/** Stores each stem as a root. */
const STORE_ROOTS = `
  insert into morphemes (language, form, kind)
  select distinct f.language, f.stem, 'root'::morpheme_kind from (${FOUND}) f
  on conflict (language, kind, form) do nothing`;

/** Splits each word into its root and the affix, in word order. */
const STORE_SPLITS = `
  insert into word_morphemes (word_id, split, position, morpheme_id)
  select f.word_id,
         coalesce((select max(m.split) + 1 from word_morphemes m where m.word_id = f.word_id), 0),
         v.position,
         case when (v.position = 0) = ($2 = 'prefix')
              then (select a.id from morphemes a
                     where a.language = f.language and a.kind = $2::morpheme_kind and a.form = $1)
              else (select r.id from morphemes r
                     where r.language = f.language and r.kind = 'root' and r.form = f.stem) end
    from (${FOUND}) f
   cross join (values (0), (1)) as v(position)`;

/** Writes each affix and the split of every word that spells it, the way discovery would for a larger lexicon. */
export async function splitWordsByAffix(
  dataSource: DataSource,
  affixes: readonly (readonly [form: string, kind: "prefix" | "suffix"])[],
): Promise<void> {
  for (const [form, kind] of affixes) {
    await dataSource.query(STORE_AFFIX, [form, kind]);
    await dataSource.query(STORE_ROOTS, [form, kind]);
    await dataSource.query(STORE_SPLITS, [form, kind]);
  }
}
