import { z } from "zod";

import { EMBEDDING_COLUMN_WIDTH } from "../../../embed-senses/embed-senses.constants";

// 🔐 Private Constants

/** Most candidates a scan may return; `ef_search` stops at 1000. */
export const MAXIMUM_POOL = 1000;

const DEFAULT_POOL = 100;

const count = z.int().min(1).max(MAXIMUM_POOL).default(10);

const pool = z.int().min(1).max(MAXIMUM_POOL).default(DEFAULT_POOL);

const partOfSpeech = z.string().min(1).optional();

// 🔑 Public Constants

/** Rows the index slice returns before the full vectors re-rank them. */
export const CANDIDATE_COUNT = DEFAULT_POOL;

/** Leading dimensions the HNSW expression index covers. */
export const INDEX_SLICE_WIDTH = 1024;

/** A sense, point or text, with count, pool and part of speech. */
export const similarSensesInputSchema = z
  .union([
    z.strictObject({ count, partOfSpeech, pool, senseId: z.uuid() }),
    z.strictObject({
      count,
      partOfSpeech,
      point: z.array(z.number()).length(EMBEDDING_COLUMN_WIDTH),
      pool,
    }),
    z.strictObject({ count, partOfSpeech, pool, text: z.string().min(1) }),
  ])
  .refine((input) => input.count <= input.pool, {
    error: "The count cannot exceed the candidate pool.",
  });

/** Tuples a filtered scan may visit; the default is 20000. */
export const FILTERED_MAX_SCAN_TUPLES = 100_000;

/** Settings that keep the index scan from stopping short of the candidates. */
export const SEARCH_SETTINGS_SQL = `select set_config('hnsw.ef_search', $1, true),
  set_config('hnsw.iterative_scan', 'strict_order', true)`;

// Takes the nearest rows by the indexed slice, then re-ranks them on the full
// vector. $1 is the query vector, $2 and $3 the model and dimensions, $4 a
// sense id to leave out and $5 the count wanted; $6, with a filter, the part of speech.
/** Funnel SQL for a pool, with or without a part of speech. */
export const buildSimilarSensesSql = (
  candidates: number,
  filtered: boolean,
): string => {
  const filter = filtered
    ? "and (select w.part_of_speech from words w where w.id = s.word_id) = $6"
    : "";

  return `
  with candidates as (
    select s.id, s.embedding
      from senses s
     where s.embedding is not null
       and s.embedding_model = $2
       and s.embedding_dimensions = $3
       and ($4::uuid is null or s.id <> $4::uuid)
       ${filter}
     order by l2_normalize(subvector(s.embedding, 1, ${INDEX_SLICE_WIDTH}))::halfvec(${INDEX_SLICE_WIDTH})
              <=> l2_normalize(subvector($1::halfvec(${EMBEDDING_COLUMN_WIDTH}), 1, ${INDEX_SLICE_WIDTH}))::halfvec(${INDEX_SLICE_WIDTH})
     limit ${candidates}
  )
  select id as "senseId",
         1 - (embedding <=> $1::halfvec(${EMBEDDING_COLUMN_WIDTH})) as similarity
    from candidates
   order by embedding <=> $1::halfvec(${EMBEDDING_COLUMN_WIDTH}), id
   limit $5`;
};

/** The funnel over the default pool, with no filter. */
export const SIMILAR_SENSES_SQL = buildSimilarSensesSql(CANDIDATE_COUNT, false);

/** A sense that has no embedding by the configured model and dimensions. */
export class SenseNotEmbeddedError extends Error {
  constructor(senseId: string) {
    super(`Sense ${senseId} has no embedding by the configured model.`);
    this.name = "SenseNotEmbeddedError";
  }
}
