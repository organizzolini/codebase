import "reflect-metadata";
import { CommandFactory } from "nest-commander";

import { LoggerService } from "@codebase/observability";

import { createCommandFactoryOptions } from "./sempientor-cli.constants";
import { SempientorCliModule } from "./sempientor-cli.module";

/** Logs to standard error, so standard output holds only a command's result; a failed command sets a non-zero exit code. */
async function main(): Promise<void> {
  LoggerService.logToStandardError();

  await CommandFactory.run(SempientorCliModule, createCommandFactoryOptions());
}

void main();
