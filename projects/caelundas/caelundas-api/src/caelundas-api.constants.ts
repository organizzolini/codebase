import { z } from "zod";

import { corsOriginsSchema } from "@codebase/interface";
import { postgresEnvironmentSchema } from "@codebase/persistence";

// 🌱 Add environment schema fields here
export const environmentSchema = z.object({
  ...postgresEnvironmentSchema({ project: "caelundas" }),
  CAELUNDAS_API_CORS_ORIGINS: corsOriginsSchema(),
  CAELUNDAS_API_LIGHTSHIP_PORT: z.coerce.number().default(9000),
  CAELUNDAS_API_PORT: z.coerce.number().default(3000),
  CAELUNDAS_API_VAPID_PRIVATE_KEY: z.string().optional(),
});
