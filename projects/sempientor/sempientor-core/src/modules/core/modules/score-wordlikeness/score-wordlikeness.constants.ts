import { z } from "zod";

// 🔐 Private Constants

// 🔑 Public Constants

/** Highest probability given to a segment or pair the corpus never shows. */
export const FLOOR_PROBABILITY = 1e-6;

/** What building a model is told; each field defaults. */
export const modelOptionsSchema = z.strictObject({
  floor: z.number().gt(0).lt(1).default(FLOOR_PROBABILITY),
});

/** A transcription to score: slashes around at least one phoneme. */
export const transcriptionSchema = z.string().regex(/^\/.+\/$/u);

/** Every learned segment row. */
export const SEGMENT_PROBABILITIES_SQL = `
  select slot::text as slot, slot_index as "slotIndex", segment, probability
    from phonotactic_segments`;

/** Every learned biphone row. */
export const BIPHONE_PROBABILITIES_SQL = `
  select preceding, following, probability from phonotactic_biphones`;
