import "reflect-metadata";
import { CommandFactory } from "nest-commander";

import { COMMAND_FACTORY_OPTIONS } from "./persistence.constants";
import { MainModule } from "./persistence.module";

/**
 * Bootstraps the database command line with logs routed through a pino
 * `LoggerService`. Sets a non-zero exit code when a command fails.
 */
async function main(): Promise<void> {
  await CommandFactory.run(MainModule, COMMAND_FACTORY_OPTIONS);
}

void main();
