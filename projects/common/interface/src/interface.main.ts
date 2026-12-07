import "reflect-metadata";
import { NestApplicationContextOptions } from "@nestjs/common/interfaces/nest-application-context-options.interface.js";
import { CommandFactory } from "nest-commander";

import { LoggerService } from "@codebase/observability";

import { InterfaceModule } from "./interface.module";

/**
 * Bootstraps the interface command line, which an API's `schema` target runs
 * by path. Sets a non-zero exit code when a command fails.
 */
async function main(): Promise<void> {
  const logger = new LoggerService();
  logger.setContext("CommandFactory");

  await CommandFactory.run(
    InterfaceModule,
    Object.assign(new NestApplicationContextOptions(), {
      bufferLogs: true,
      logger,
      serviceErrorHandler: (error: Error) => {
        logger.error(error.message, error.stack);
        process.exitCode = 1;
      },
    }),
  );
}

void main();
