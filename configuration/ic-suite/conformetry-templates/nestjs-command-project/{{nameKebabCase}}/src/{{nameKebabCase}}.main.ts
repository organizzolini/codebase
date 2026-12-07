import "reflect-metadata";

import { NestApplicationContextOptions } from "@nestjs/common/interfaces/nest-application-context-options.interface.js";
import { CommandFactory } from "nest-commander";

import { LoggerService } from "@codebase/observability";
import { {{namePascalCase}}Module } from "./{{nameKebabCase}}.module";

async function main(): Promise<void> {
  const logger = new LoggerService();
  logger.setContext("CommandFactory");

  await CommandFactory.run({{namePascalCase}}Module, Object.assign(new NestApplicationContextOptions(), {
    bufferLogs: true,
    logger,
    serviceErrorHandler: (error: Error) => {
      logger.error(error.message, error.stack);
      process.exitCode = 1;
    },
  }));
}

void main();
