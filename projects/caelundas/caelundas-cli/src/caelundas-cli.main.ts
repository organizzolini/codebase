import "reflect-metadata";
import { CommandFactory } from "nest-commander";

import { createCommandFactoryOptions } from "./caelundas-cli.constants";
import { MainModule } from "./caelundas-cli.module";

/** Bootstraps the NestJS CLI application via `nest-commander`, wiring up pino logging before the module initializes. */
async function main(): Promise<void> {
  await CommandFactory.run(MainModule, createCommandFactoryOptions());
}

void main();
