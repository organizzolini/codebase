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
});

/** Dimensions or vectors that do not fit the embedding column, which the run refuses to store. */
export class EmbeddingWidthError extends Error {
  constructor(width: number) {
    super(
      `The embedding column holds ${EMBEDDING_COLUMN_WIDTH} dimensions, not ${width}.`,
    );
    this.name = "EmbeddingWidthError";
  }
}
