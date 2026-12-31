import { z } from "zod";

import {
  CLUSTER_JOB_TARGETS,
  projectOptionSchema,
} from "../../cluster-jobs.constants";

// 🔐 Private Constants

// 🔑 Public Constants

/** Message: no command to run. */
export const NO_COMMAND_MESSAGE =
  "name the command to run after --, such as -- dictionary --start=a";

/** The options and command, and the message each bad one fails with. */
export const ingestDataSchema = z.object({
  arguments: z.array(z.string()).min(1, NO_COMMAND_MESSAGE),
  project: projectOptionSchema,
  set: z
    .array(
      z
        .string()
        .regex(/^[A-Z][A-Z0-9_]*=/u, "--set must be NAME=value")
        .transform((setting): [string, string] => {
          const split = setting.indexOf("=");
          return [setting.slice(0, split), setting.slice(split + 1)];
        }),
    )
    .default([]),
  target: z.enum(CLUSTER_JOB_TARGETS, {
    error: "--target is required: production or staging",
  }),
});
