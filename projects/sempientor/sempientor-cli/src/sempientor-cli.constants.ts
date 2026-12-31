import { z } from "zod";

import { postgresEnvironmentSchema } from "@codebase/persistence";
import { sempientorModelEnvironmentSchema } from "@codebase/sempientor-core";

// 🔐 Private Constants

// 🔑 Public Constants

/** A whole number from zero: an offset. */
export const wholeNumberSchema = z.coerce.number().int().min(0);

/** A whole number from one: a limit. */
export const positiveNumberSchema = z.coerce.number().int().min(1);

// Only the commands that call a model need the OpenRouter variables.
/** Postgres variables plus the optional OpenRouter variables. */
export const environmentSchema = z.object({
  ...postgresEnvironmentSchema({ project: "sempientor" }),
  ...sempientorModelEnvironmentSchema.shape,
});
