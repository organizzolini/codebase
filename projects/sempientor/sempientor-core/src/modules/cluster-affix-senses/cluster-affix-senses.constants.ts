import { z } from "zod";

import { affixKind } from "@codebase/sempientor-db";

// 🔐 Private Constants

// 🔑 Public Constants

/** Parts of speech that name an affix, never a base. */
export const AFFIX_PARTS_OF_SPEECH: readonly string[] = [
  "circumfix",
  "infix",
  "interfix",
  "prefix",
  "suffix",
];

/** Leading dimensions of each embedding the clustering compares. */
export const CLUSTER_SLICE_WIDTH = 1024;

/** Most passes that reassign senses to their nearest cluster. */
export const MAX_SETTLE_PASSES = 20;

/** Affixes a run takes unless it says otherwise. */
export const DEFAULT_AFFIX_LIMIT = 100;

/** Most embedded senses of one affix a run clusters. */
export const DEFAULT_MAXIMUM_SENSES = 2000;

/** What a clustering run is told; each field defaults. */
export const clusterAffixSensesInputSchema = z.strictObject({
  embeddingModel: z.string().min(1).optional(),
  form: z.string().min(1).optional(),
  kind: z.enum(affixKind).optional(),
  language: z.string().min(1).default("en"),
  limit: z.int().min(1).default(DEFAULT_AFFIX_LIMIT),
  maximumSenses: z.int().min(1).default(DEFAULT_MAXIMUM_SENSES),
  minimumWords: z.int().min(1).default(2),
  offset: z.int().min(0).default(0),
  threshold: z.number().min(-1).max(1).default(0.7),
});

// $1 is the language, $2 and $3 the optional form and kind, $4 the limit, $5 the affixes to skip.
/** The discovered affixes to cluster, the one with the most words first. */
export const AFFIXES_SQL = `
  select a.id as "affixId", a.form, a.kind::text as kind
    from affixes a
   where a.language = $1
     and ($2::text is null or a.form = $2)
     and ($3::text is null or a.kind::text = $3)
     and exists (select 1 from word_affixes l where l.affix_id = a.id)
   order by a.word_count desc, a.id
  offset $5 limit $4`;

// $1 is the affix, $2 and $3 the model and dimensions the senses must carry, $4 the most to take.
// The sample is the first $4 by the hash of the sense id, so a rerun takes the same ones.
/** The embedded senses of the words bearing the affix, sampled. */
export const SENSES_SQL = `
  select s.id as "senseId", s.word_id as "wordId", s.position,
         subvector(s.embedding, 1, ${CLUSTER_SLICE_WIDTH})::text as vector
    from senses s
   where s.id in (select t.id
                    from senses t
                   where t.embedding is not null
                     and t.embedding_model = $2
                     and t.embedding_dimensions = $3
                     and t.word_id in (select l.word_id from word_affixes l where l.affix_id = $1)
                   order by md5(t.id::text), t.id
                   limit $4)
   order by s.id`;

/** Up to two distinct embeddings among the affix's senses. */
export const EMBEDDINGS_SQL = `
  select distinct s.embedding_model as model, s.embedding_dimensions as dimensions,
         s.embedding_version as version
    from senses s
   where s.embedding is not null
     and s.word_id in (select l.word_id from word_affixes l where l.affix_id = $1)
   limit 2`;

// $1 is the affix, $2 and $3 the model and dimensions the member senses must carry.
/** Sets each induced sense to its members' normalized mean embedding. */
export const CENTROIDS_SQL = `
  update morpheme_senses m
     set embedding = c.centroid, embedding_model = $2, updated_at = now()
    from (select x.sense_id, l2_normalize(avg(s.embedding)) as centroid
            from morpheme_sense_members x
            join senses s on s.id = x.word_sense_id
           where x.affix_id = $1
             and s.embedding is not null
             and s.embedding_model = $2
             and s.embedding_dimensions = $3
           group by x.sense_id) c
   where m.id = c.sense_id`;

/** Every word bearing the affix. */
export const OCCURRENCES_SQL = `
  select l.id as "wordAffixId", l.word_id as "wordId"
    from word_affixes l
   where l.affix_id = $1
   order by l.id`;

/** The senses an affix already has, with the word affixes each holds. */
export const STORED_SENSES_SQL = `
  select s.id, s.position,
         coalesce(array_agg(t.word_affix_id::text)
                  filter (where t.id is not null), array[]::text[]) as "wordAffixIds"
    from morpheme_senses s
    left join morpheme_sense_members t on t.sense_id = s.id
   where s.affix_id = $1
   group by s.id, s.position`;

/** Checks a vector the database wrote out as text. */
export const vectorSchema = z.array(z.number());
