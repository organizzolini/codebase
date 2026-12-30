import { codometerReportSchema } from "@codometer/output";
import { z } from "zod";

import type { NestApplicationOptions } from "@nestjs/common";

// 🔐 Private Constants

/** A project's report, or why it has none. */
const outcomeSchema = z.union([
  z.object({ report: codometerReportSchema }),
  z.object({ error: z.string() }),
]);

// 🔑 Public Constants

/** Keeps the side script's bootstrap quiet. */
export const SIDE_CONTEXT_OPTIONS: Readonly<NestApplicationOptions> = {
  logger: ["error", "warn"],
};

/** The request and output files, as the script is given them. */
export const sideArgumentsSchema = z.tuple([z.string(), z.string()]);

/** A side's output file: an outcome per project. */
export const sideOutputSchema = (
  projects: number,
): z.ZodType<{ outcomes: z.infer<typeof outcomeSchema>[] }> =>
  z.object({ outcomes: z.array(outcomeSchema).length(projects) });

/** One side's request file. */
export const sideRequestSchema = z.object({
  projects: z.array(
    z.object({
      commandDirectory: z.string(),
      configurationPath: z.string(),
      excludeFrom: z.array(z.string()),
      workingDirectory: z.string(),
    }),
  ),
});
