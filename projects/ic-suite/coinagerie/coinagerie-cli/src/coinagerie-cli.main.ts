#!/usr/bin/env node
// The shebang makes the emitted main usable as this package's `bin`.
import "reflect-metadata";
import { CommandFactory } from "nest-commander";

import { createCommandFactoryOptions } from "@codebase/observability";

import { CoinagerieCliModule } from "./coinagerie-cli.module";

/**
 * Boots the command-line host. Diagnostics go to standard error, which must be
 * chosen before the logger is first built.
 */
async function main(): Promise<void> {
  await CommandFactory.run(
    CoinagerieCliModule,
    createCommandFactoryOptions({ logsToStandardError: true }),
  );
}

void main();
