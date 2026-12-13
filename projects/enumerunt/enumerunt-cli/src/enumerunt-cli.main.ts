import "reflect-metadata";

import { CommandFactory } from "nest-commander";

import { createCommandFactoryOptions } from "./enumerunt-cli.constants";
import { EnumeruntCliModule } from "./enumerunt-cli.module";

async function main(): Promise<void> {
  await CommandFactory.run(EnumeruntCliModule, createCommandFactoryOptions());
}

void main();
