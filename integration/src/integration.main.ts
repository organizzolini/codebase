import "reflect-metadata";
import { CommandFactory } from "nest-commander";

import { createCommandFactoryOptions } from "./integration.constants";
import { MainModule } from "./integration.module";

/** Bootstraps the integration CLI application. */
async function main(): Promise<void> {
  await CommandFactory.run(MainModule, createCommandFactoryOptions());
}

void main();
