import { z } from "zod";

import { AFFIX_KINDS } from "../../../cluster-affix-senses/cluster-affix-senses.constants";
import { EMBEDDING_COLUMN_WIDTH } from "../../../embed-senses/embed-senses.constants";

// 🔐 Private Constants

const MAXIMUM_MATCHES = 50;

const DEFAULT_MATCHES = 10;

const matches = z.int().min(1).max(MAXIMUM_MATCHES).default(DEFAULT_MATCHES);

// 🔑 Public Constants

/** Longest description, in characters, that is embedded. */
export const MAXIMUM_DESCRIPTION_LENGTH = 500;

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

// $1 is the description's vector, $2 and $3 the model and dimensions, $4 the
// language and $5 the affix count. Exact: every embedded affix entry is ranked.
/** The best sense of each affix by cosine, with member count. */
export const AFFIX_MATCHES_SQL = `
  select best."morphemeId", best.form, best.kind, best."senseId", best.gloss,
         best.similarity,
         (select count(*) from morpheme_sense_members x
           where x.morpheme_id = best."morphemeId")::int as "memberCount"
    from (
      select distinct on (m.id)
             m.id as "morphemeId", m.form, m.kind::text as kind,
             s.id as "senseId", s.gloss,
             1 - (s.embedding <=> $1::halfvec(${EMBEDDING_COLUMN_WIDTH})) as similarity,
             s.embedding <=> $1::halfvec(${EMBEDDING_COLUMN_WIDTH}) as distance
        from senses s
        join words w on w.id = s.word_id
        join morphemes m
          on m.language = w.language and m.kind::text = w.part_of_speech
         and lower(trim(both '-' from w.lemma)) = m.form
       where s.embedding is not null
         and s.embedding_model = $2
         and s.embedding_dimensions = $3
         and w.language = $4
         and m.kind <> 'root'
       order by m.id, distance, s.id
    ) best
   order by best.distance, best."senseId"
   limit $5`;

/** Whether any sense carries an embedding by the model and dimensions. */
export const ANY_EMBEDDING_SQL = `
  select exists (
    select 1 from senses
     where embedding is not null
       and embedding_model = $1 and embedding_dimensions = $2
  ) as present`;
