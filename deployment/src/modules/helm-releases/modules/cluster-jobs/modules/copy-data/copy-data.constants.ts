import { z } from "zod";

import {
  CLUSTER_JOB_TARGETS,
  projectOptionSchema,
} from "../../cluster-jobs.constants";

// 🔐 Private Constants

/** The error of an end that is missing or unknown. */
const endMessage = (option: string): string =>
  `${option} is required: ${CLUSTER_JOB_TARGETS.join(" or ")}`;

// 🔑 Public Constants

/** The options, and the message each bad one fails with. */
export const copyDataSchema = z
  .object({
    dryRun: z.boolean().default(false),
    mode: z.enum(["merge", "replace"], {
      error:
        "--mode is required: merge inserts and updates rows and deletes none, replace leaves the target exactly as the source",
    }),
    project: projectOptionSchema,
    source: z.enum(CLUSTER_JOB_TARGETS, { error: endMessage("--source") }),
    table: z.array(z.string().min(1)).default([]),
    target: z.enum(CLUSTER_JOB_TARGETS, { error: endMessage("--target") }),
  })
  .refine(({ source, target }) => source !== target, {
    error: "--source and --target must differ",
  });

/** What a dry run adds to how to follow its Job. */
export const DRY_RUN_MESSAGE =
  "This is a dry run: its log says what the copy would change, and it copies nothing.";
