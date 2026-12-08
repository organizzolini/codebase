import "reflect-metadata";
import { CommandFactory } from "nest-commander";

import { COMMAND_FACTORY_OPTIONS } from "./deployment.constants";
import { MainModule } from "./deployment.module";

/** Bootstraps the deployment CLI application. */
async function main(): Promise<void> {
  await CommandFactory.run(MainModule, COMMAND_FACTORY_OPTIONS);
}

void main();
