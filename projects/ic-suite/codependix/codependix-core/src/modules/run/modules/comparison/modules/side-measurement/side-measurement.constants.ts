import { z } from "zod";

import type { SideOutcome, SideRequest } from "./side-measurement.types";
import type { NestApplicationOptions } from "@nestjs/common";

// 🔐 Private Constants

const nodeSchema = z.object({
  file: z.string().optional(),
  name: z.string(),
  project: z.string().optional(),
});

const graphSchema = z.object({
  cycles: z.array(z.array(nodeSchema)),
  edges: z.array(
    z.object({
      implicit: z.boolean().optional(),
      source: nodeSchema,
      target: nodeSchema,
    }),
  ),
});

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
      graphs: z.object({
        fileImports: graphSchema,
        nestjsModules: graphSchema,
        nxProjects: graphSchema,
      }),
      projects: z.array(z.object({ name: z.string(), root: z.string() })),
    }),
  }),
  z.object({
    matches: z.array(
      z.object({ entry: z.string(), roots: z.array(z.string()) }),
    ),
  }),
  z.object({ failure: z.string() }),
]);

/** One side's request file. */
export const sideRequestSchema: z.ZodType<SideRequest> = z.object({
  configurationPath: z.string(),
  directories: z.array(z.string()).optional(),
  ownConfigurationPath: z.string().optional(),
  selection: z
    .object({ projects: z.string().optional(), tags: z.string().optional() })
    .optional(),
  workspaceRoot: z.string(),
});
