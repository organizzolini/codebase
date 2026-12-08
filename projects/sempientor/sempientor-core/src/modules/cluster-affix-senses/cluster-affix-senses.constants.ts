import { z } from "zod";

// 🔐 Private Constants

// 🔑 Public Constants

/** The morpheme kinds that are affixes, not roots. */
export const AFFIX_KINDS = [
  "circumfix",
  "infix",
  "interfix",
  "prefix",
  "suffix",
] as const;

/** Leading dimensions of each embedding the clustering compares. */
export const CLUSTER_SLICE_WIDTH = 1024;

/** Most passes that reassign senses to their nearest cluster. */
export const MAX_SETTLE_PASSES = 20;

/** What a clustering run is told; each field defaults. */
export const clusterAffixSensesInputSchema = z.strictObject({
  embeddingModel: z.string().min(1).optional(),
  form: z.string().min(1).optional(),
  kind: z.enum(AFFIX_KINDS).optional(),
  language: z.string().min(1).default("en"),
  limit: z.int().min(1).default(100),
  minimumWords: z.int().min(1).default(2),
  threshold: z.number().min(-1).max(1).default(0.7),
});

/** The affixes to cluster, the most attested first, up to the limit. */
export const AFFIXES_SQL = `
  select e.id as "morphemeId", e.form, e.kind
    from morphemes e
    join morphemization_parts p on p.morpheme_id = e.id
   where e.language = $1
     and e.kind::text = any($2::text[])
     and ($3::text is null or e.form = $3)
     and ($4::text is null or e.kind::text = $4)
   group by e.id, e.form, e.kind
   order by count(p.id) desc, e.form, e.kind, e.id
   limit $5`;

// $1 is the morpheme, $2 and $3 the model and dimensions the senses must carry.
/** The embedded senses of the words bearing the morpheme. */
export const SENSES_SQL = `
  select s.id as "senseId", s.word_id as "wordId", s.position,
         subvector(s.embedding, 1, ${CLUSTER_SLICE_WIDTH})::text as vector
    from senses s
   where s.embedding is not null
     and s.embedding_model = $2
     and s.embedding_dimensions = $3
     and s.word_id in (
       select m.word_id
         from morphemizations m
         join morphemization_parts p on p.morphemization_id = m.id
        where p.morpheme_id = $1)
   order by s.id`;

/** The embedding model that embedded most of the morpheme's senses. */
export const EMBEDDING_MODEL_SQL = `
  select s.embedding_model as model
    from senses s
   where s.embedding is not null
     and s.embedding_dimensions = $2
     and s.word_id in (
       select m.word_id
         from morphemizations m
         join morphemization_parts p on p.morphemization_id = m.id
        where p.morpheme_id = $1)
   group by s.embedding_model
   order by count(*) desc, s.embedding_model
   limit 1`;

/** Every occurrence of the morpheme with the word it is in. */
export const PARTS_SQL = `
  select p.id as "partId", m.word_id as "wordId"
    from morphemization_parts p
    join morphemizations m on m.id = p.morphemization_id
   where p.morpheme_id = $1
   order by p.id`;

/** The senses a morpheme already has, with the occurrences each holds. */
export const STORED_SENSES_SQL = `
  select s.id, s.position,
         coalesce(array_agg(t.morphemization_part_id::text)
                  filter (where t.id is not null), array[]::text[]) as "partIds"
    from morpheme_senses s
    left join morpheme_sense_members t on t.sense_id = s.id
   where s.morpheme_id = $1
   group by s.id, s.position`;

/** Checks a vector the database wrote out as text. */
export const vectorSchema = z.array(z.number());
