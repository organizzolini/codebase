import "reflect-metadata";
import { CommandFactory } from "nest-commander";

import { COMMAND_FACTORY_OPTIONS } from "./lexico-cli.constants";
import { MainModule } from "./lexico-cli.module";

/**
 * nest-commander's default handler exits 0 on a failed command, so this one logs the error and sets a non-zero exit code.
 */
async function main(): Promise<void> {
  await CommandFactory.run(MainModule, COMMAND_FACTORY_OPTIONS);
}

void main();
