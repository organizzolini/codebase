import { z } from "zod";

import { EMBEDDING_COLUMN_WIDTH } from "../embed-senses/embed-senses.constants";

// 🔐 Private Constants

const count = z.int().min(1).max(100).default(10);

// 🔑 Public Constants

/** Rows the index slice returns before the full vectors re-rank them. */
export const CANDIDATE_COUNT = 100;

/** Leading dimensions the HNSW expression index covers. */
export const INDEX_SLICE_WIDTH = 1024;

/** One of a sense, a point or a text, with a count. */
export const similarSensesInputSchema = z.union([
  z.strictObject({ count, senseId: z.uuid() }),
  z.strictObject({
    count,
    point: z.array(z.number()).length(EMBEDDING_COLUMN_WIDTH),
  }),
  z.strictObject({ count, text: z.string().min(1) }),
]);

/** Settings that keep the index scan from stopping short of the candidates. */
export const SEARCH_SETTINGS_SQL = `select set_config('hnsw.ef_search', $1, true),
  set_config('hnsw.iterative_scan', 'strict_order', true)`;

// Takes the nearest rows by the indexed slice, then re-ranks them on the full
// vector. $1 is the query vector, $2 and $3 the model and dimensions, $4 a
// sense id to leave out and $5 the count wanted.
/** The funnel: index slice for candidates, full vector to re-rank. */
export const SIMILAR_SENSES_SQL = `
  with candidates as (
    select s.id, s.embedding
      from senses s
     where s.embedding is not null
       and s.embedding_model = $2
       and s.embedding_dimensions = $3
       and ($4::uuid is null or s.id <> $4::uuid)
     order by l2_normalize(subvector(s.embedding, 1, ${INDEX_SLICE_WIDTH}))::halfvec(${INDEX_SLICE_WIDTH})
              <=> l2_normalize(subvector($1::halfvec(${EMBEDDING_COLUMN_WIDTH}), 1, ${INDEX_SLICE_WIDTH}))::halfvec(${INDEX_SLICE_WIDTH})
     limit ${CANDIDATE_COUNT}
  )
  select id as "senseId",
         1 - (embedding <=> $1::halfvec(${EMBEDDING_COLUMN_WIDTH})) as similarity
    from candidates
   order by embedding <=> $1::halfvec(${EMBEDDING_COLUMN_WIDTH}), id
   limit $5`;

/** A sense that has no embedding by the configured model and dimensions. */
export class SenseNotEmbeddedError extends Error {
  constructor(senseId: string) {
    super(`Sense ${senseId} has no embedding by the configured model.`);
    this.name = "SenseNotEmbeddedError";
  }
}
