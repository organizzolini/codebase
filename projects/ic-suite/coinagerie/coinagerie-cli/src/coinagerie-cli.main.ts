#!/usr/bin/env node
// The shebang makes the emitted main usable as this package's `bin`.
import "reflect-metadata";
import { CommandFactory } from "nest-commander";

import { COMMAND_FACTORY_OPTIONS } from "./coinagerie-cli.constants";
import { CoinagerieCliModule } from "./coinagerie-cli.module";

/**
 * Boots the command-line host. Diagnostics go to standard error, which must be
 * chosen before the logger is first built.
 */
async function main(): Promise<void> {
  await CommandFactory.run(CoinagerieCliModule, COMMAND_FACTORY_OPTIONS);
}

void main();
