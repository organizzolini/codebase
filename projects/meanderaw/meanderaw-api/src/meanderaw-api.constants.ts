import { z } from "zod";

import { postgresEnvironmentSchema } from "@codebase/persistence";

// 🔏 Private Constants

// 🌎 Public Constants

// 🌱 Add environment schema fields here
export const environmentSchema = z.object({
  ...postgresEnvironmentSchema({ project: "meanderaw" }),
  MEANDERAW_API_CORS_ORIGINS: z
    .string()
    .default("*")
    .transform((origins) =>
      origins
        .split(",")
        .map((origin) => origin.trim())
        .filter((origin) => origin.length > 0),
    ),
  MEANDERAW_API_LIGHTSHIP_PORT: z.coerce.number().default(9002),
  MEANDERAW_API_PORT: z.coerce.number().default(8367),
});
