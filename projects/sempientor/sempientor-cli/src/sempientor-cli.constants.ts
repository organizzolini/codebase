import { z } from "zod";

import { postgresEnvironmentSchema } from "@codebase/persistence";
import { sempientorModelEnvironmentSchema } from "@codebase/sempientor-core";

// 🔐 Private Constants

// 🔑 Public Constants

// Only the commands that call a model need the OpenRouter variables.
/** Postgres variables plus the optional OpenRouter variables. */
export const environmentSchema = z.object({
  ...postgresEnvironmentSchema({ project: "sempientor" }),
  ...sempientorModelEnvironmentSchema.shape,
});
