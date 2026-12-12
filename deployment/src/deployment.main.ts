import "reflect-metadata";
import { CommandFactory } from "nest-commander";

import { createCommandFactoryOptions } from "./deployment.constants";
import { MainModule } from "./deployment.module";

/** Bootstraps the deployment CLI application. */
async function main(): Promise<void> {
  await CommandFactory.run(MainModule, createCommandFactoryOptions());
}

void main();
