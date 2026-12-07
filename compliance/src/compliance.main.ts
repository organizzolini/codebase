import "reflect-metadata";
import { NestApplicationContextOptions } from "@nestjs/common/interfaces/nest-application-context-options.interface.js";
import { CommandFactory } from "nest-commander";

import { LoggerService } from "@codebase/observability";

import { ComplianceModule } from "./compliance.module";

/** Starts the compliance command-line interface. */
async function main(): Promise<void> {
  const logger = new LoggerService();
  logger.setContext("CommandFactory");

  await CommandFactory.run(
    ComplianceModule,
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
