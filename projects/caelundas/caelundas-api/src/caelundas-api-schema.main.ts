import "reflect-metadata";
import { CommandFactory } from "nest-commander";

import { LoggerService } from "@codebase/observability";

import { SchemaModule } from "./modules/schema/schema.module";

/** Bootstraps the command line that prints the API's GraphQL schema. */
async function main(): Promise<void> {
  const logger = new LoggerService();
  logger.setContext("CommandFactory");

  await CommandFactory.run(SchemaModule, {
    bufferLogs: true,
    logger,
    // nest-commander's default `serviceErrorHandler` leaves the process to exit `0` on a thrown
    // command error, so set a non-zero exit code for CI to fail on.
    serviceErrorHandler: (error: Error) => {
      logger.error(error.message, error.stack);
      process.exitCode = 1;
    },
  });
}

void main();
