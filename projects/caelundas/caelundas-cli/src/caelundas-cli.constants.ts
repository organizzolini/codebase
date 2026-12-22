import { z } from "zod";

import { CAELUNDAS_PROJECT } from "@codebase/caelundas-db";
import { LoggerService } from "@codebase/observability";
import { postgresEnvironmentSchema } from "@codebase/persistence";

import type { CommandFactory } from "nest-commander";

// 🔐 Private Constants

// 🔑 Public Constants

/** Builds the options for `CommandFactory.run`, creating the logger when called. */
export const createCommandFactoryOptions = (): Readonly<
  Extract<Parameters<typeof CommandFactory.run>[1], { bufferLogs?: boolean }>
> => {
  const logger = new LoggerService();
  logger.setContext("CommandFactory");

  return {
    bufferLogs: true,
    logger,
    // nest-commander's default error handler leaves the process exiting 0 on a
    // thrown command error, so set a failing exit code for CI to see.
    serviceErrorHandler: (error: Error) => {
      logger.error(error.message, error.stack);
      process.exitCode = 1;
    },
  };
};

/** Constellations saved per chunk, edges included. */
export const CONSTELLATION_SAVE_CHUNK_SIZE = 40;

/** Milliseconds in one minute. */
export const MILLISECONDS_PER_MINUTE = 60_000;

/** Minutes in one day. */
export const MINUTES_PER_DAY = 1440;

/** Postgres bind-parameter limit; bulk inserts are split under it. */
export const POSTGRES_MAXIMUM_PARAMETERS = 65_535;

// 🌱 Add environment schema fields here
export const environmentSchema = z.object({
  ...postgresEnvironmentSchema({ project: CAELUNDAS_PROJECT }),
  END_DATE: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "END_DATE must be in YYYY-MM-DD format")
    .optional(),
  LATITUDE: z.coerce.number().min(-90).max(90).optional(),
  LONGITUDE: z.coerce.number().min(-180).max(180).optional(),
  START_DATE: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "START_DATE must be in YYYY-MM-DD format")
    .optional(),
});
