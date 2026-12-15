import { z } from "zod";

import { EMBED_BATCH_SIZE } from "../model/model.constants";

// 🔐 Private Constants

// 🔑 Public Constants

/** Width of the embedding column, which every stored vector must match. */
export const EMBEDDING_COLUMN_WIDTH = 4096;

/** What an embedding run is told; each field defaults. */
export const embedSensesInputSchema = z.object({
  batchSize: z.int().min(1).max(EMBED_BATCH_SIZE).default(EMBED_BATCH_SIZE),
  dimensions: z.int().positive().default(EMBEDDING_COLUMN_WIDTH),
  limit: z.int().min(1).optional(),
  offset: z.int().min(0).default(0),
});

// $1 model, $2 dimensions, $3 places to skip, $4 most places to take. Every sense has a place, embedded or not, so a window never moves; words rank by their widest affix, those with none last.
/** Ids of senses in the window that still need an embedding. */
export const PENDING_SENSE_IDS_SQL = `
  with placed as (
    select s.id,
           row_number() over (order by r.rank desc nulls last, s.id) as place,
           (s.embedding is null
            or s.embedding_model is distinct from $1
            or s.embedding_dimensions is distinct from $2) as pending
      from senses s
      left join (select l.word_id, max(a.word_count) as rank
                   from word_affixes l
                   join affixes a on a.id = l.affix_id
                  group by l.word_id) r on r.word_id = s.word_id)
  select id from placed
   where pending and place > $3 and ($4::int is null or place <= $3 + $4::int)
   order by place`;

/** The senses with their words, in the order of the ids. */
export const PENDING_SENSES_SQL = `
  select s.id, s.gloss, w.lemma, w.part_of_speech as "partOfSpeech"
    from senses s join words w on w.id = s.word_id
   where s.id = any($1::uuid[])
   order by array_position($1::uuid[], s.id)`;

/** Dimensions or vectors that do not fit the embedding column, which the run refuses to store. */
export class EmbeddingWidthError extends Error {
  constructor(width: number) {
    super(
      `The embedding column holds ${EMBEDDING_COLUMN_WIDTH} dimensions, not ${width}.`,
    );
    this.name = "EmbeddingWidthError";
  }
}
