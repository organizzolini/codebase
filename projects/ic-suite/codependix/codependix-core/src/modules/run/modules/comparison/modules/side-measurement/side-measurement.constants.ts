// Read by `src/side.ts` before Nx loads, so nothing here may reach `@nx/devkit`.
import path from "node:path";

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
  directories: z.array(z.string()),
  ownConfigurationPath: z.string().optional(),
  selection: z
    .object({ projects: z.string().optional(), tags: z.string().optional() })
    .optional(),
  workspaceRoot: z.string(),
});

/** Points Nx at one side alone, dropping every inherited `NX_` variable. */
export const isolateNxEnvironment = (
  environment: NodeJS.ProcessEnv,
  workspaceRoot: string,
): void => {
  for (const name of Object.keys(environment)) {
    // A surrounding Nx task sets several that name the checkout.
    if (name.startsWith("NX_")) Reflect.deleteProperty(environment, name);
  }

  // Unset, Nx shares a cache between checkouts of one repository.
  const cache = path.join(workspaceRoot, ".nx");

  Object.assign(environment, {
    NX_CACHE_DIRECTORY: path.join(cache, "cache"),
    NX_DAEMON: "false",
    NX_WORKSPACE_DATA_DIRECTORY: path.join(cache, "workspace-data"),
    NX_WORKSPACE_ROOT_PATH: workspaceRoot,
  });
};
