import { z } from "zod";

// 🔐 Private Constants

// 🔑 Public Constants

/** The options, and the message each bad one fails with. */
export const POSTGRESQL_NORMALIZATION_MEASURE_SCHEMA = z.object({
  format: z
    .enum(["json", "markdown"], "--format must be json or markdown")
    .default("markdown"),
  output: z.string().exactOptional(),
  sourceUri: z.string(),
});
