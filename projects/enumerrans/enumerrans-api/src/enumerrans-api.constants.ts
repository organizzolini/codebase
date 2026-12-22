import { z } from "zod";

import { postgresEnvironmentSchema } from "@codebase/persistence";

// 🌱 Add environment schema fields here
export const environmentSchema = z.object({
  ...postgresEnvironmentSchema({ project: "enumerrans" }),
  ENUMERRANS_API_CORS_ORIGINS: z
    .string()
    .default("")
    .transform((origins) =>
      origins
        .split(",")
        .map((origin) => origin.trim())
        .filter((origin) => origin.length > 0),
    ),
  ENUMERRANS_API_LIGHTSHIP_PORT: z.coerce.number().default(9000),
  ENUMERRANS_API_PORT: z.coerce.number().default(3000),
});
