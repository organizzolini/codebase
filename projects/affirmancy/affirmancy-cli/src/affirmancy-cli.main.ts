import "reflect-metadata";
import { CommandFactory } from "nest-commander";

import { createCommandFactoryOptions } from "./affirmancy-cli.constants";
import { AffirmancyCliModule } from "./affirmancy-cli.module";

/**
 * nest-commander's default handler exits 0 on a failed command, so this one logs the error and sets a non-zero exit code.
 */
async function main(): Promise<void> {
  await CommandFactory.run(AffirmancyCliModule, createCommandFactoryOptions());
}

void main();
