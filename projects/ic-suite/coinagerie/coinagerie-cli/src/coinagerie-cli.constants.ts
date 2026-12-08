import { z } from "zod";

import { LoggerService } from "@codebase/observability";

import type { CommandFactory } from "nest-commander";

// 🔐 Private Constants

const logger = (() => {
  LoggerService.logToStandardError();
  const instance = new LoggerService();
  instance.setContext("CommandFactory");

  return instance;
})();

// 🔑 Public Constants

/** Options passed to `CommandFactory.run` when bootstrapping the CLI. */
export const COMMAND_FACTORY_OPTIONS: Readonly<
  Extract<Parameters<typeof CommandFactory.run>[1], { bufferLogs?: boolean }>
> = {
  bufferLogs: true,
  logger,
  serviceErrorHandler: (error: Error) => {
    logger.error(error.message, error.stack);
    process.exitCode = 1;
  },
};

// 🌱 Add environment schema fields here
export const environmentSchema = z.object({});
