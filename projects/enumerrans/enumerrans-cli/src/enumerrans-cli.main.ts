import "reflect-metadata";
import { CommandFactory } from "nest-commander";

import { createCommandFactoryOptions } from "./enumerrans-cli.constants";
import { EnumerransCliModule } from "./enumerrans-cli.module";

/** Bootstraps the enumerrans command line through `nest-commander`, with pino logging. */
async function main(): Promise<void> {
  await CommandFactory.run(EnumerransCliModule, createCommandFactoryOptions());
}

void main();
