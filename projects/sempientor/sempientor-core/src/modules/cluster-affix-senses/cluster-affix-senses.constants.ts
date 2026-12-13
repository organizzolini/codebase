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

/** Cosine at which two senses of one morpheme count as one and merge. */
export const MERGE_SIMILARITY = 0.9;

/** Share of a sense's members a base part of speech needs to be selected by it. */
export const SELECTED_SHARE = 0.25;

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

/** Where a run left off in the order of most words first, then id. */
export const morphemeCursorSchema = z.strictObject({
  id: z.string().min(1),
  wordCount: z.int().min(0),
});

// $1 is the language, $2 and $3 the optional form and kind, $4 the limit, $5 the morphemes to skip, $6 and $7 the word count and id to go after.
/** The prefixes and suffixes that real splits use, the one with the most words first. */
export const MORPHEMES_SQL = `
  select f.id as "id", f.form, f.kind::text as kind, f.word_count::int as "wordCount"
    from morpheme_forms f
   where f.language = $1
     and f.kind in ('prefix', 'suffix')
     and ($2::text is null or f.form = $2)
     and ($3::text is null or f.kind::text = $3)
     and ($6::int is null or f.word_count < $6 or (f.word_count = $6 and f.id > $7::uuid))
     and exists (select 1 from word_morphemes m where m.morpheme_id = f.id)
   order by f.word_count desc, f.id
  offset $5 limit $4`;

// $1 is the morpheme, $2 and $3 the model and dimensions the senses must carry, $4 the most to take.
// The sample is the first $4 by the hash of the sense id, so a rerun takes the same ones.
/** The embedded senses of the words split on the morpheme, sampled. */
export const SENSES_SQL = `
  select s.id as "senseId", s.word_id as "wordId", s.position,
         subvector(s.embedding, 1, ${CLUSTER_SLICE_WIDTH})::text as vector
    from senses s
   where s.id in (select t.id
                    from senses t
                   where t.embedding is not null
                     and t.embedding_model = $2
                     and t.embedding_dimensions = $3
                     and t.word_id in (select m.word_id from word_morphemes m where m.morpheme_id = $1)
                   order by md5(t.id::text), t.id
                   limit $4)
   order by s.id`;

/** Up to two distinct embeddings among the senses of the words split on the morpheme. */
export const EMBEDDINGS_SQL = `
  select distinct s.embedding_model as model, s.embedding_dimensions as dimensions,
         s.embedding_version as version
    from senses s
   where s.embedding is not null
     and s.word_id in (select m.word_id from word_morphemes m where m.morpheme_id = $1)
   limit 2`;

// $1 is the morpheme, $2 and $3 the model and dimensions the member senses must carry.
/** Sets each induced sense to its members' normalized mean embedding. */
export const CENTROIDS_SQL = `
  update morpheme_senses m
     set embedding = c.centroid, embedding_model = $2, updated_at = now()
    from (select x.sense_id, l2_normalize(avg(s.embedding)) as centroid
            from morpheme_sense_members x
            join morpheme_senses ms on ms.id = x.sense_id and ms.morpheme_id = $1
            join senses s on s.id = x.word_sense_id
           where s.embedding is not null
             and s.embedding_model = $2
             and s.embedding_dimensions = $3
           group by x.sense_id) c
   where m.id = c.sense_id`;

// A word's first split on the morpheme names its base word: the split's root, if it has one.
/** Every word split on the morpheme, with the stem and base word its split leaves. */
export const OCCURRENCES_SQL = `
  select distinct on (a.word_id) a.id as "wordMorphemeId", a.word_id as "wordId",
         coalesce(r.form, case f.kind
           when 'prefix' then substr(w.lemma, length(f.form) + 1)
           else left(w.lemma, greatest(length(w.lemma) - length(f.form), 0)) end) as stem,
         r.word_id as "stemWordId", bw.part_of_speech as "basePartOfSpeech"
    from word_morphemes a
    join morpheme_forms f on f.id = a.morpheme_id
    join words w on w.id = a.word_id
    left join lateral (
      select x.form, x.word_id
        from word_morphemes m join morpheme_forms x on x.id = m.morpheme_id
       where m.word_id = a.word_id and m.split = a.split and x.kind = 'root'
       order by m.position limit 1) r on true
    left join words bw on bw.id = r.word_id
   where a.morpheme_id = $1
   order by a.word_id, a.split, a.id`;

/** The senses a morpheme already has, with the word morphemes each holds. */
export const STORED_SENSES_SQL = `
  select s.id, s.position, s.definition is not null as defined,
         coalesce(array_agg(t.word_morpheme_id::text)
                  filter (where t.word_morpheme_id is not null), array[]::text[]) as "wordMorphemeIds"
    from morpheme_senses s
    left join morpheme_sense_members t on t.sense_id = s.id
   where s.morpheme_id = $1
   group by s.id, s.position`;

// The legacy affixes row keeps its attestation once set, so a rerun never downgrades it.
/** Makes sure the legacy affixes row of the morpheme exists, and returns its id. */
export const LEGACY_AFFIX_SQL = `
  insert into affixes (language, form, kind, attested, word_count)
  select f.language, f.form, f.kind::text::affix_kind, f.in_wiktionary, f.word_count
    from morpheme_forms f where f.id = $1
  on conflict (language, form, kind) do update
    set attested = affixes.attested or excluded.attested, updated_at = now()
  returning id`;

// $1 is the legacy affix, $2 to $4 the words, their stems and the words spelled as the stems.
/** Makes sure each word has its legacy word affixes row, and returns their ids. */
export const LEGACY_WORD_AFFIXES_SQL = `
  insert into word_affixes (word_id, affix_id, stem, stem_word_id)
  select v.word_id, $1, v.stem, v.stem_word_id
    from unnest($2::uuid[], $3::text[], $4::uuid[]) as v(word_id, stem, stem_word_id)
  on conflict (word_id, affix_id) do update
    set stem = excluded.stem, stem_word_id = excluded.stem_word_id, updated_at = now()
  returning id, word_id as "wordId"`;

/** Frees the positions of kept senses while they move. */
export const CLEAR_POSITIONS_SQL = `
  update morpheme_senses set position = -1 - position, updated_at = now()
        where id = any($1::uuid[])`;

/** Sets kept senses at their new positions. */
export const MOVE_TO_SQL = `
  update morpheme_senses set position = v.position, updated_at = now()
         from unnest($1::uuid[], $2::int[]) as v(id, position)
        where morpheme_senses.id = v.id`;

/** Records the chosen word sense of each member that differs. */
export const REFRESH_WORD_SENSES_SQL = `
  update morpheme_sense_members t set word_sense_id = v.word_sense_id, updated_at = now()
         from unnest($1::uuid[], $2::uuid[]) as v(word_morpheme_id, word_sense_id)
        where t.word_morpheme_id = v.word_morpheme_id
          and t.word_sense_id is distinct from v.word_sense_id`;

/** Sets the parts of speech of kept senses. */
export const KEPT_PARTS_SQL = `
  update morpheme_senses s
          set selected_parts_of_speech = string_to_array(v.parts, ','), updated_at = now()
         from unnest($1::uuid[], $2::text[]) as v(id, parts)
        where s.id = v.id`;

/** Fills kept senses' definitions that are still null, or all when $5 is true. */
export const KEPT_DEFINITIONS_SQL = `
  update morpheme_senses s
          set definition = v.definition, induced_model = v.model,
              induced_version = v.version, updated_at = now()
         from unnest($1::uuid[], $2::text[], $3::text[], $4::text[])
              as v(id, definition, model, version)
        where s.id = v.id and ($5::boolean or s.definition is null)
        returning s.id`;

/** Inserts new senses with their parts of speech and definitions. */
export const NEW_SENSES_SQL = `
  insert into morpheme_senses
         (affix_id, morpheme_id, position, selected_parts_of_speech,
          definition, induced_model, induced_version)
       select $1, $2, v.position, string_to_array(v.parts, ','),
              v.definition, v.model, v.version
         from unnest($3::int[], $4::text[], $5::text[], $6::text[], $7::text[])
              as v(position, parts, definition, model, version)`;

/** Inserts the members of the new senses. */
export const NEW_MEMBERS_SQL = `
  insert into morpheme_sense_members
         (affix_id, word_affix_id, word_morpheme_id, sense_id, word_sense_id)
       select $1, v.word_affix_id, v.word_morpheme_id, s.id, v.word_sense_id
         from unnest($2::uuid[], $3::uuid[], $4::int[], $5::uuid[])
              as v(word_affix_id, word_morpheme_id, position, word_sense_id)
         join morpheme_senses s on s.affix_id = $1 and s.position = v.position`;

/** Checks a vector the database wrote out as text. */
export const vectorSchema = z.array(z.number());
