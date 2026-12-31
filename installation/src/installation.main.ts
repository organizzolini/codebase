import "reflect-metadata";
import { CommandFactory } from "nest-commander";

import { createCommandFactoryOptions } from "@codebase/observability";

import { MainModule } from "./installation.module";

/**
 * Bootstraps the installation CLI application. Diagnostics go to standard error,
 * since standard output is a command's result that the skills hook reads whole.
 */
async function main(): Promise<void> {
  await CommandFactory.run(
    MainModule,
    createCommandFactoryOptions({ logsToStandardError: true }),
  );
}

void main();
