import { z } from "zod";

import type { SideOutcome, SideRequest } from "./side-measurement.types";
import type { NestApplicationOptions } from "@nestjs/common";

// 🔐 Private Constants

/** Words travel as pairs, never as keys of an object. */
const wordsSchema = z
  .array(z.tuple([z.string(), z.string()]))
  .transform((words) => new Map(words));

// 🔑 Public Constants

/** Keeps the side script's bootstrap quiet. */
export const SIDE_CONTEXT_OPTIONS: Readonly<NestApplicationOptions> = {
  logger: ["error", "warn"],
};

/** The request and output files, as the script is given them. */
export const sideArgumentsSchema = z.tuple([z.string(), z.string()]);

/** A side's output file. */
export const sideOutcomeSchema: z.ZodType<SideOutcome> = z.union([
  z.object({
    measurement: z.object({
      glossaries: z
        .array(z.object({ name: z.string(), words: z.array(z.string()) }))
        .optional(),
      projects: z.array(
        z.object({ name: z.string(), root: z.string(), words: wordsSchema }),
      ),
    }),
  }),
  z.object({ failure: z.string() }),
]);

/** One side's request file. */
export const sideRequestSchema: z.ZodType<SideRequest> = z.object({
  directories: z.array(z.string()).optional(),
  projectConfigurationPath: z.string(),
  shouldListOthers: z.boolean().optional(),
  workspaceRoot: z.string(),
});

/** An outcome as its file holds it, each project's words as pairs. */
export const writeOutcome = (outcome: SideOutcome): string => {
  if ("failure" in outcome) return JSON.stringify(outcome);

  const { measurement } = outcome;
  const projects = measurement.projects.map((project) => ({
    ...project,
    words: [...project.words],
  }));

  return JSON.stringify({ measurement: { ...measurement, projects } });
};
