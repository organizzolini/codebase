import { z } from "zod";

import { inferenceEnvironmentSchema } from "@codebase/inference";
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
      process.exitCode = 1;
      logger.error("💥 Failed running command", error.stack, {
        message: error.message,
      });
    },
  };
};

// Only the embeddings command needs the OpenRouter variables.
/** Postgres variables plus the optional OpenRouter variables. */
export const environmentSchema = z.object({
  ...postgresEnvironmentSchema({ project: "lexico" }),
  ...inferenceEnvironmentSchema
    .pick({ OPENROUTER_API_KEY: true, OPENROUTER_EMBEDDING_MODEL: true })
    .partial().shape,
});
