import "reflect-metadata";
import { CommandFactory } from "nest-commander";

import { createCommandFactoryOptions } from "@codebase/observability";

import { InterfaceModule } from "./interface.module";

/**
 * Bootstraps the interface command line, which an API's `schema` target runs
 * by path. Sets a non-zero exit code when a command fails.
 */
async function main(): Promise<void> {
  await CommandFactory.run(InterfaceModule, createCommandFactoryOptions());
}

void main();
