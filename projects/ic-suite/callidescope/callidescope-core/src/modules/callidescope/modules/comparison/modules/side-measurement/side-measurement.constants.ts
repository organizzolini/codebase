import { z } from "zod";

import type { MeasuredCallStacks } from "../../../call-stacks/call-stacks.types";
import type { SideOutcome, SideRequest } from "./side-measurement.types";
import type { NestApplicationOptions } from "@nestjs/common";

// 🔐 Private Constants

/** The call stacks a side wrote. */
const callStacksSchema: z.ZodType<MeasuredCallStacks> = z.object({
  callables: z.array(
    z.object({
      address: z.string(),
      breadth: z.number(),
      depth: z.number(),
      isLowerBound: z.boolean(),
      projectName: z.string(),
    }),
  ),
  entryPoints: z.array(z.array(z.number())),
  projectNames: z.array(z.string()),
  unreachedProjectNames: z.array(z.string()),
});

// 🔑 Public Constants

/** What a side with no project to measure sends back. */
export const NO_CALL_STACKS: MeasuredCallStacks = {
  callables: [],
  entryPoints: [],
  projectNames: [],
  unreachedProjectNames: [],
};

/** Keeps the side script's bootstrap quiet. */
export const SIDE_CONTEXT_OPTIONS: Readonly<NestApplicationOptions> = {
  logger: ["error", "warn"],
};

/** The request and output files, as the script is given them. */
export const sideArgumentsSchema = z.tuple([z.string(), z.string()]);

/** A side's output file. */
export const sideOutcomeSchema: z.ZodType<SideOutcome> = z.union([
  z.object({ absent: z.array(z.string()), callStacks: callStacksSchema }),
  z.object({
    failures: z.array(z.object({ directory: z.string(), reason: z.string() })),
  }),
]);

/** One side's request file. */
export const sideRequestSchema: z.ZodType<SideRequest> = z.object({
  configurationPath: z.string(),
  configurationRoot: z.string(),
  directories: z.array(z.string()),
  workspaceRoot: z.string(),
});
