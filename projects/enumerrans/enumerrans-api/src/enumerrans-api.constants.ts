import { z } from "zod";

import { corsOriginsSchema } from "@codebase/interface";
import { postgresEnvironmentSchema } from "@codebase/persistence";

// 🌱 Add environment schema fields here
export const environmentSchema = z.object({
  ...postgresEnvironmentSchema({ project: "enumerrans" }),
  ENUMERRANS_API_CORS_ORIGINS: corsOriginsSchema(),
  ENUMERRANS_API_LIGHTSHIP_PORT: z.coerce.number().default(9000),
  ENUMERRANS_API_PORT: z.coerce.number().default(3000),
});
