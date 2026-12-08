import "reflect-metadata";
import { CommandFactory } from "nest-commander";

import { createCommandFactoryOptions } from "./meanderaw-cli.constants";
import { MainModule } from "./meanderaw-cli.module";

/** Bootstraps the NestJS CLI application via `nest-commander`, wiring up pino logging before the module initializes. */
async function main(): Promise<void> {
  await CommandFactory.run(MainModule, createCommandFactoryOptions());
}

void main();
