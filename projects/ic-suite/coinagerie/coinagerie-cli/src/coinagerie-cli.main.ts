#!/usr/bin/env node
// The shebang makes the emitted main usable as this package's `bin`.
import "reflect-metadata";
import { CommandFactory } from "nest-commander";

import { LoggerService } from "@codebase/observability";

import { CoinagerieCliModule } from "./coinagerie-cli.module";

/**
 * Boots the command-line host. Diagnostics go to standard error, which must be
 * chosen before the logger is first built.
 */
async function main(): Promise<void> {
  LoggerService.logToStandardError();

  const logger = new LoggerService();
  logger.setContext("CommandFactory");

  await CommandFactory.run(CoinagerieCliModule, {
    bufferLogs: true,
    logger,
    serviceErrorHandler: (error: Error) => {
      logger.error(error.message, error.stack);
      process.exitCode = 1;
    },
  });
}

void main();
