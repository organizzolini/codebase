import { z } from "zod";

import { AFFIX_KINDS } from "../../../cluster-affix-senses/cluster-affix-senses.constants";
import { EMBEDDING_COLUMN_WIDTH } from "../../../embed-senses/embed-senses.constants";
import { INDEX_SLICE_WIDTH } from "../../similar-senses.constants";

// 🔐 Private Constants

const MAXIMUM_MATCHES = 50;

const AFFIX_POOL = 200;

const DEFAULT_MATCHES = 10;

const matches = z.int().min(1).max(MAXIMUM_MATCHES).default(DEFAULT_MATCHES);

// 🔑 Public Constants

/** Longest description, in characters, that is embedded. */
export const MAXIMUM_DESCRIPTION_LENGTH = 500;

/** Induced senses the centroid scan keeps for the full vector to re-rank. */
export const AFFIX_SCAN_WIDTH = AFFIX_POOL;

/** Senses the root search scans for each root asked for. */
export const ROOT_SCAN_FACTOR = 20;

/** The affix kinds, whose entries never count as roots. */
export const AFFIX_PARTS_OF_SPEECH: readonly string[] = AFFIX_KINDS;

/** A description, counts of roots and affixes, language, part of speech. */
export const matchMorphemesInputSchema = z.strictObject({
  affixCount: matches,
  description: z.string().trim().min(1).max(MAXIMUM_DESCRIPTION_LENGTH),
  language: z.string().min(1).default("en"),
  partOfSpeech: z.string().min(1).optional(),
  rootCount: matches,
});

// $1 is the sense ids nearest the description, best first, $2 their
// similarities, $3 the affix kinds, $4 the language and $5 the root count.
/** The best sense of each root morpheme among those senses, best first. */
export const ROOT_MATCHES_SQL = `
  select best."morphemeId", best.form, best."senseId", best."wordId",
         best.lemma, best."partOfSpeech", best.gloss, best.similarity
    from (
      select distinct on (m.id)
             m.id as "morphemeId", m.form, s.id as "senseId", w.id as "wordId",
             w.lemma, w.part_of_speech as "partOfSpeech", s.gloss,
             ($2::float8[])[array_position($1::uuid[], s.id)] as similarity,
             array_position($1::uuid[], s.id) as rank
        from senses s
        join words w on w.id = s.word_id
        join morphemes m
          on m.language = w.language and m.kind = 'root'
         and lower(m.form) = lower(w.lemma)
       where s.id = any($1::uuid[])
         and w.language = $4
         and w.part_of_speech <> all($3::text[])
       order by m.id, rank
    ) best
   order by best.rank
   limit $5`;

// $1 is the description's vector, $2 the model, $3 the language, $4 the count. The
// induced arm takes the nearest centroids by the HNSW slice, re-ranked on the full
// vector; the entry arm ranks every embedded affix entry. Each affix keeps its best.
/** The best sense of each affix, induced or dictionary, best first. */
export const AFFIX_MATCHES_SQL = `
  with induced as (
    select m.id as "senseId", m.affix_id,
           coalesce(m.definition, '') as gloss, m.embedding
      from morpheme_senses m
     where m.embedding is not null and m.embedding_model = $2
     order by l2_normalize(subvector(m.embedding, 1, ${INDEX_SLICE_WIDTH}))::halfvec(${INDEX_SLICE_WIDTH})
              <=> l2_normalize(subvector($1::halfvec(${EMBEDDING_COLUMN_WIDTH}), 1, ${INDEX_SLICE_WIDTH}))::halfvec(${INDEX_SLICE_WIDTH})
     limit ${AFFIX_POOL}
  ), found as (
    select a.id as "morphemeId", a.form, a.kind::text as kind, i."senseId", i.gloss,
           1 - (i.embedding <=> $1::halfvec(${EMBEDDING_COLUMN_WIDTH})) as similarity
      from induced i
      join affixes a on a.id = i.affix_id and a.language = $3
    union all
    select a.id, a.form, a.kind::text, s.id, s.gloss,
           1 - (s.embedding <=> $1::halfvec(${EMBEDDING_COLUMN_WIDTH}))
      from words w
      join affixes a
        on a.language = w.language and a.kind::text = w.part_of_speech
       and a.form = lower(trim(both '-' from w.lemma))
      join senses s on s.word_id = w.id
     where w.language = $3 and w.part_of_speech in ('prefix', 'suffix')
       and s.embedding is not null
       and s.embedding_model = $2 and s.embedding_dimensions = ${EMBEDDING_COLUMN_WIDTH}
  ), best as (
    select distinct on ("morphemeId") *
      from found
     order by "morphemeId", similarity desc, "senseId"
  ), top as (
    select * from best order by similarity desc, "senseId" limit $4
  )
  select t."morphemeId", t.form, t.kind, t."senseId",
         case when t.gloss = '' then t.form || ' (induced sense)' else t.gloss end as gloss,
         t.similarity, coalesce(c.members, 0)::int as "memberCount"
    from top t
    left join (select x.affix_id, count(*) as members
                 from morpheme_sense_members x
                where x.affix_id in (select "morphemeId" from top)
                group by x.affix_id) c on c.affix_id = t."morphemeId"
   order by t.similarity desc, t."senseId"`;

/** Whether any sense carries an embedding by the model and dimensions. */
export const ANY_EMBEDDING_SQL = `
  select exists (
    select 1 from senses
     where embedding is not null
       and embedding_model = $1 and embedding_dimensions = $2
  ) as present`;
