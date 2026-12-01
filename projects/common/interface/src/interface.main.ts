import "reflect-metadata";
import { CommandFactory } from "nest-commander";

import { LoggerService } from "@codebase/observability";

import { MainModule } from "./interface.module";

import type { NestApplicationContextOptions } from "@nestjs/common/interfaces/nest-application-context-options.interface";

/**
 * Bootstraps the interface command line, which an API's `schema` target runs
 * by path. Sets a non-zero exit code when a command fails.
 */
async function main(): Promise<void> {
  const logger = new LoggerService();
  logger.setContext("CommandFactory");

  const options: Pick<
    NestApplicationContextOptions,
    "bufferLogs" | "logger"
  > & { serviceErrorHandler: (error: Error) => void } = {
    bufferLogs: true,
    logger,
    serviceErrorHandler: (error: Error) => {
      logger.error(error.message, error.stack);
      process.exitCode = 1;
    },
  };

  await CommandFactory.run(MainModule, options);
}

void main();
