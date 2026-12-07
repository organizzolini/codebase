import "reflect-metadata";
import { NestApplicationContextOptions } from "@nestjs/common/interfaces/nest-application-context-options.interface.js";
import { CommandFactory } from "nest-commander";

import { LoggerService } from "@codebase/observability";

import { AffirmancyCliModule } from "./affirmancy-cli.module";

/**
 * nest-commander's default handler exits 0 on a failed command, so this one logs the error and sets a non-zero exit code.
 */
async function main(): Promise<void> {
  const logger = new LoggerService();
  logger.setContext("CommandFactory");

  await CommandFactory.run(
    AffirmancyCliModule,
    Object.assign(new NestApplicationContextOptions(), {
      bufferLogs: true,
      logger,
      serviceErrorHandler: (error: Error) => {
        process.exitCode = 1;
        logger.error("💥 Failed running command", error.stack, {
          message: error.message,
        });
      },
    }),
  );
}

void main();
