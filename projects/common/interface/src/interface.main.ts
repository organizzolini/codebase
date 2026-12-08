import "reflect-metadata";
import { CommandFactory } from "nest-commander";

import { COMMAND_FACTORY_OPTIONS } from "./interface.constants";
import { InterfaceModule } from "./interface.module";

/**
 * Bootstraps the interface command line, which an API's `schema` target runs
 * by path. Sets a non-zero exit code when a command fails.
 */
async function main(): Promise<void> {
  await CommandFactory.run(InterfaceModule, COMMAND_FACTORY_OPTIONS);
}

void main();
