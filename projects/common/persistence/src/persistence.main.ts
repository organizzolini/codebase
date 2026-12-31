import "reflect-metadata";
import { CommandFactory } from "nest-commander";

import { createCommandFactoryOptions } from "@codebase/observability";

import { MainModule } from "./persistence.module";

/**
 * Bootstraps the database command line with logs routed through a pino
 * `LoggerService`. Sets a non-zero exit code when a command fails.
 */
async function main(): Promise<void> {
  await CommandFactory.run(MainModule, createCommandFactoryOptions());
}

void main();
