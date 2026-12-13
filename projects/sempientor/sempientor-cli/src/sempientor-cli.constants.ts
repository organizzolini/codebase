import { z } from "zod";

import { LoggerService } from "@codebase/observability";
import { postgresEnvironmentSchema } from "@codebase/persistence";
import { sempientorModelEnvironmentSchema } from "@codebase/sempientor-core";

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
    serviceErrorHandler: (error: Error) => {
      logger.error(error.message, error.stack);
      process.exitCode = 1;
    },
  };
};

/** A whole number from zero: an offset. */
export const wholeNumberSchema = z.coerce.number().int().min(0);

/** A whole number from one: a limit. */
export const positiveNumberSchema = z.coerce.number().int().min(1);

// Only the commands that call a model need the OpenRouter variables.
/** Postgres variables plus the optional OpenRouter variables. */
export const environmentSchema = z.object({
  ...postgresEnvironmentSchema({ project: "sempientor" }),
  ...sempientorModelEnvironmentSchema.shape,
});
