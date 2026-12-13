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
});

/** The place a run checkpoints: the last sense it embedded, by its word's widest morpheme and id. */
export const embedCursorSchema = z.object({
  id: z.uuid(),
  width: z.int().min(0),
});

// $1 model, $2 dimensions, $3 and $4 the cursor's width and id (both null before the first batch), $5 most senses to take. Senses come widest morpheme first, then by id; words with none have width 0.
/** The next senses after the cursor that still need an embedding, with their words. */
export const PENDING_SENSES_AFTER_SQL = `
  with widths as (
    select wm.word_id, max(mf.word_count) as width
      from word_morphemes wm
      join morpheme_forms mf on mf.id = wm.morpheme_id
     group by wm.word_id)
  select s.id, s.gloss, w.lemma, w.part_of_speech as "partOfSpeech",
         coalesce(wd.width, 0)::int as width
    from senses s
    join words w on w.id = s.word_id
    left join widths wd on wd.word_id = s.word_id
   where (s.embedding is null
          or s.embedding_model is distinct from $1
          or s.embedding_dimensions is distinct from $2)
     and ($3::int is null
          or coalesce(wd.width, 0) < $3::int
          or (coalesce(wd.width, 0) = $3::int and s.id > $4::uuid))
   order by coalesce(wd.width, 0) desc, s.id
   limit $5::int`;

/** Dimensions or vectors that do not fit the embedding column, which the run refuses to store. */
export class EmbeddingWidthError extends Error {
  constructor(width: number) {
    super(
      `The embedding column holds ${EMBEDDING_COLUMN_WIDTH} dimensions, not ${width}.`,
    );
    this.name = "EmbeddingWidthError";
  }
}
