import { availableParallelism } from "node:os";

import { z } from "zod";

import { postgresEnvironmentSchema } from "@codebase/persistence";

import {
  EDGE_BUDGET,
  MINIMUM_EDGE_BUDGET,
} from "./modules/enumeration/enumeration.constants";

import type { NestApplicationOptions } from "@nestjs/common";
// 🔐 Private Constants

// 🔑 Public Constants

/** Options passed to `NestFactory.createApplicationContext` in draw workers. */
export const WORKER_CONTEXT_OPTIONS: Readonly<NestApplicationOptions> = {
  logger: false,
};

// 🌱 Add environment schema fields here
export const environmentSchema = z.object({
  // Below 3 no shape fits, so a draw would store the historical meanders alone;
  // above 24 a shape outgrows memory.
  DRAW_EDGE_BUDGET: z.coerce
    .number()
    .int()
    .min(MINIMUM_EDGE_BUDGET)
    .max(EDGE_BUDGET)
    .default(EDGE_BUDGET),
  DRAW_MAXIMUM_COLUMNS: z.coerce
    .number()
    .int()
    .positive()
    .default(Number.MAX_SAFE_INTEGER),
  DRAW_MAXIMUM_ROWS: z.coerce
    .number()
    .int()
    .positive()
    .default(Number.MAX_SAFE_INTEGER),
  // How many worker threads a draw run draws its meanders across: every core but the one
  // the main thread inserts rows on. Zero draws them in-process instead.
  DRAW_WORKERS: z.coerce
    .number()
    .int()
    .nonnegative()
    .default(Math.max(availableParallelism() - 1, 0)),
  ...postgresEnvironmentSchema({ project: "meanderaw" }),
});
