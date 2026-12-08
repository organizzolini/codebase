import "reflect-metadata";
import { CommandFactory } from "nest-commander";

import { COMMAND_FACTORY_OPTIONS } from "./caelundas-cli.constants";
import { MainModule } from "./caelundas-cli.module";

/** Bootstraps the NestJS CLI application via `nest-commander`, wiring up pino logging before the module initializes. */
async function main(): Promise<void> {
  await CommandFactory.run(MainModule, COMMAND_FACTORY_OPTIONS);
}

void main();
