import { z } from "zod";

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
    serviceErrorHandler: (error: Error) => {
      logger.error(error.message, error.stack);
      process.exitCode = 1;
    },
  };
};

/** The `SEMPIENTOR_POSTGRES_*` connection variables, each defaulted from the project's name. */
export const environmentSchema = z.object({
  ...postgresEnvironmentSchema({ project: "sempientor" }),
});
