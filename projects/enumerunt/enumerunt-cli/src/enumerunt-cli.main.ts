import "reflect-metadata";
import { CommandFactory } from "nest-commander";

import { createCommandFactoryOptions } from "./enumerunt-cli.constants";
import { EnumeruntCliModule } from "./enumerunt-cli.module";

/** Bootstraps the enumerunt command line through `nest-commander`, with pino logging. */
async function main(): Promise<void> {
  await CommandFactory.run(EnumeruntCliModule, createCommandFactoryOptions());
}

void main();
