import { z } from "zod";

import { LoggerService } from "@codebase/observability";

import type { RunRejection } from "@conformetry/core";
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
    errorHandler: (error: Error) => {
      process.exitCode = 1;
      logger.error(error);
    },
    logger,
    serviceErrorHandler: (error: Error) => {
      logger.error(error.message, error.stack);
      process.exitCode = 1;
    },
  };
};

/** Writes a listing to standard output, or reports why there is none. */
export const reportListing = (
  logger: LoggerService,
  listing: string | { rejection: RunRejection },
): void => {
  if (typeof listing === "string") console.info(listing);
  else reportRejection(logger, listing.rejection);
};

/** Logs why a run was refused, and fails the command. */
export const reportRejection = (
  logger: LoggerService,
  rejection: RunRejection,
): void => {
  logger.error(
    rejection.kind === "command-line"
      ? "🚫 Rejected the command line"
      : "🚫 Rejected the configuration",
    undefined,
    { reason: rejection.reasons.join(" ") },
  );
  process.exitCode = 1;
};

/** The `--config` flag's name, as refusals print it. */
export const CONFIGURATION_FLAG_SURFACE = "the --config flag";

// 🌱 Add environment schema fields here
export const environmentSchema = z.object({});
