import type { DataSource } from "@codebase/sempientor-db";

/** Each affix as a morpheme, counting the words that bear it. */
const AFFIX_MORPHEMES = `
  insert into morpheme_forms (language, form, kind, in_wiktionary, word_count)
  select e.language, e.form, e.kind::text::morpheme_kind, e.attested,
         (select count(*) from word_affixes l where l.affix_id = e.id)
    from affixes e
  on conflict (language, kind, form) do update set word_count = excluded.word_count`;

/** Each stem as a root morpheme, spelled as a word where one is linked. */
const ROOT_MORPHEMES = `
  insert into morpheme_forms (language, form, kind, word_id)
  select distinct on (e.language, l.stem) e.language, l.stem, 'root'::morpheme_kind, l.stem_word_id
    from word_affixes l join affixes e on e.id = l.affix_id
   order by e.language, l.stem, l.stem_word_id nulls last
  on conflict (language, kind, form) do nothing`;

/** A split of each word that bears an affix and has none naming it: root and affix in word order. */
const SPLITS = `
  with pending as (
    select l.word_id, e.kind, af.id as affix_id, rf.id as root_id,
           coalesce((select max(m.split) + 1 from word_morphemes m where m.word_id = l.word_id), 0)
             + row_number() over (partition by l.word_id order by e.form) - 1 as split
      from word_affixes l
      join affixes e on e.id = l.affix_id
      join morpheme_forms af on af.language = e.language and af.form = e.form
       and af.kind = e.kind::text::morpheme_kind
      join morpheme_forms rf on rf.language = e.language and rf.form = l.stem and rf.kind = 'root'
     where not exists (
       select 1 from word_morphemes m where m.word_id = l.word_id and m.morpheme_id = af.id))
  insert into word_morphemes (word_id, split, position, morpheme_id)
  select p.word_id, p.split, v.position, v.morpheme_id
    from pending p
   cross join lateral (values
     (0, case p.kind when 'prefix' then p.affix_id else p.root_id end),
     (1, case p.kind when 'prefix' then p.root_id else p.affix_id end)
   ) as v(position, morpheme_id)`;

/**
 * Writes the splits that the word affixes imply, so a fixture that discovery
 * left stem-less still has the real splits `induce` reads.
 */
export async function splitsFromWordAffixes(
  dataSource: DataSource,
): Promise<void> {
  await dataSource.query(AFFIX_MORPHEMES);
  await dataSource.query(ROOT_MORPHEMES);
  await dataSource.query(SPLITS);
}
