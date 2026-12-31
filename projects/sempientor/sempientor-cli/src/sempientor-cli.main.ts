import "reflect-metadata";
import { CommandFactory } from "nest-commander";

import { createCommandFactoryOptions } from "@codebase/observability";

import { SempientorCliModule } from "./sempientor-cli.module";

/** Logs to standard error, so standard output holds only a command's result; a failed command sets a non-zero exit code. */
async function main(): Promise<void> {
  await CommandFactory.run(
    SempientorCliModule,
    createCommandFactoryOptions({ logsToStandardError: true }),
  );
}

void main();
