import "reflect-metadata";
import { CommandFactory } from "nest-commander";

import { createCommandFactoryOptions } from "./documentation.constants";
import { MainModule } from "./documentation.module";

/** Runs the documentation command-line application. */
async function main(): Promise<void> {
  await CommandFactory.run(MainModule, createCommandFactoryOptions());
}

void main();
