import "reflect-metadata";
import { CommandFactory } from "nest-commander";

import { createCommandFactoryOptions } from "./sempientor-cli.constants";
import { SempientorCliModule } from "./sempientor-cli.module";

/**
 * nest-commander exits 0 on a failed command, so the handler logs the error and sets a non-zero exit code.
 */
async function main(): Promise<void> {
  await CommandFactory.run(SempientorCliModule, createCommandFactoryOptions());
}

void main();
