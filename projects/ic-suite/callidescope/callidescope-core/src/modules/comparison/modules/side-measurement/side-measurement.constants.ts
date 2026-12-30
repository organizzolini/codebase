import { z } from "zod";

import type { MeasuredCallStacks } from "../../../callidescope/modules/call-stacks/call-stacks.types";
import type { SideOutcome, SideRequest } from "./side-measurement.types";
import type { NestApplicationOptions } from "@nestjs/common";

// 🔐 Private Constants

/** The call stacks a side wrote. */
const callStacksSchema: z.ZodType<MeasuredCallStacks> = z.object({
  callables: z.array(
    z.object({
      address: z.string(),
      breadth: z.number(),
      cycle: z.number().optional(),
      depth: z.number(),
      isLowerBound: z.boolean(),
      projectName: z.string(),
    }),
  ),
  entryPoints: z.array(z.array(z.number())),
  projectNames: z.array(z.string()),
});

// 🔑 Public Constants

/** What a side with no project to measure sends back. */
export const NO_CALL_STACKS: MeasuredCallStacks = {
  callables: [],
  entryPoints: [],
  projectNames: [],
};

/** Keeps the side script's bootstrap quiet. */
export const SIDE_CONTEXT_OPTIONS: Readonly<NestApplicationOptions> = {
  logger: ["error", "warn"],
};

/** The request and output files, as the script is given them. */
export const sideArgumentsSchema = z.tuple([z.string(), z.string()]);

/** A side's output file. */
export const sideOutcomeSchema: z.ZodType<SideOutcome> = z.union([
  z.object({
    absent: z.array(z.string()),
    callStacks: callStacksSchema,
    unresolved: z.array(
      z.object({
        address: z.string(),
        kind: z.enum(["ambiguous", "invalid", "not-found"]),
        projectName: z.string().optional(),
      }),
    ),
  }),
  z.object({ failure: z.string() }),
]);

/** One side's request file. */
export const sideRequestSchema: z.ZodType<SideRequest> = z.object({
  addressRenames: z.array(z.tuple([z.string(), z.string()])),
  configurationPath: z.string(),
  configurationRoot: z.string(),
  directories: z.array(z.string()),
  // JSON writes an undefined one as null.
  projectMoves: z.array(
    z.tuple([
      z.string(),
      z
        .string()
        .nullish()
        .transform((folder) => folder ?? undefined),
    ]),
  ),
  side: z.enum(["after", "before"]),
  workspaceRoot: z.string(),
});
