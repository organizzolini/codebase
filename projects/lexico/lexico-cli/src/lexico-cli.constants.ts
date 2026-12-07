import { z } from "zod";

import { postgresEnvironmentSchema } from "@codebase/persistence";

// 🔐 Private Constants

// 🔑 Public Constants

// 🌱 Add environment schema fields here
export const environmentSchema = z.object({
  ...postgresEnvironmentSchema({ project: "lexico" }),
});
