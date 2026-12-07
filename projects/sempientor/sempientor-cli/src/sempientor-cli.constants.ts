import { z } from "zod";

import { postgresEnvironmentSchema } from "@codebase/persistence";

// 🔐 Private Constants

// 🔑 Public Constants

/** The `SEMPIENTOR_POSTGRES_*` connection variables, each defaulted from the project's name. */
export const environmentSchema = z.object({
  ...postgresEnvironmentSchema({ project: "sempientor" }),
});
