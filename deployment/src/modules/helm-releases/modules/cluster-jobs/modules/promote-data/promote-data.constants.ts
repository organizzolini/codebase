import { z } from "zod";

import { projectOptionSchema } from "../../cluster-jobs.constants";

// 🔐 Private Constants

// 🔑 Public Constants

/** The options, and the message each bad one fails with. */
export const promoteDataSchema = z.object({
  dryRun: z.boolean().default(false),
  mode: z.enum(["merge", "replace"], {
    error:
      "--mode is required: merge inserts and updates rows and deletes none, replace leaves production exactly as staging",
  }),
  project: projectOptionSchema,
  table: z.array(z.string().min(1)).default([]),
});
