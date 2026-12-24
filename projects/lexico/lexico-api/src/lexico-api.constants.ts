import { z } from "zod";

import { inferenceEnvironmentSchema } from "@codebase/inference";
import { postgresEnvironmentSchema } from "@codebase/persistence";

// 🔐 Private Constants

// 🔑 Public Constants

// 🌱 Add environment schema fields here
export const environmentSchema = z.object({
  ...postgresEnvironmentSchema({ project: "lexico" }),
  LEXICO_API_CORS_ORIGINS: z
    .string()
    .default("")
    .transform((origins) =>
      origins
        .split(",")
        .map((origin) => origin.trim())
        .filter((origin) => origin.length > 0),
    ),
  LEXICO_API_LIGHTSHIP_PORT: z.coerce.number().default(9000),
  LEXICO_API_PORT: z.coerce.number().default(3000),
  // Both set, or a search by meaning is not offered.
  ...inferenceEnvironmentSchema
    .pick({ OPENROUTER_API_KEY: true, OPENROUTER_EMBEDDING_MODEL: true })
    .partial().shape,
});
