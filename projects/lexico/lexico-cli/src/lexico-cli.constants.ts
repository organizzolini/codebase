import { z } from "zod";

import { inferenceEnvironmentSchema } from "@codebase/inference";
import { postgresEnvironmentSchema } from "@codebase/persistence";

// 🔐 Private Constants

// 🔑 Public Constants

// Only the embeddings command needs the OpenRouter variables.
/** Postgres variables plus the optional OpenRouter variables. */
export const environmentSchema = z.object({
  ...postgresEnvironmentSchema({ project: "lexico" }),
  ...inferenceEnvironmentSchema
    .pick({ OPENROUTER_API_KEY: true, OPENROUTER_EMBEDDING_MODEL: true })
    .partial().shape,
});
