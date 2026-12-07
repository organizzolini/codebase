import "reflect-metadata";
import { NestApplicationContextOptions } from "@nestjs/common/interfaces/nest-application-context-options.interface.js";
import { CommandFactory } from "nest-commander";

import { LoggerService } from "@codebase/observability";

import { MainModule } from "./caelundas-cli.module";

/** Bootstraps the NestJS CLI application via `nest-commander`, wiring up pino logging before the module initializes. */
async function main(): Promise<void> {
  const logger = new LoggerService();
  logger.setContext("CommandFactory");

  await CommandFactory.run(
    MainModule,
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
