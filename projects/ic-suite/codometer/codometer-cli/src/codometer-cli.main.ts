#!/usr/bin/env node
// The shebang makes the emitted `src/codometer-cli.main.js` runnable as the
// package `bin` under bare `node`. Decorator metadata is already in the output
// (`emitDecoratorMetadata`), and npm and pnpm set the executable bit at install.
import "reflect-metadata";
import { CommandFactory } from "nest-commander";

import { createCommandFactoryOptions } from "@codebase/observability";

import { CodometerCliModule } from "./codometer-cli.module";
import { withDefaultCommand } from "./modules/measure/measure.utilities";

/**
 * Bootstraps the CLI. Logs go to standard error, set before the first log, so
 * standard output carries only the result document.
 */
async function main(): Promise<void> {
  process.argv = [
    ...process.argv.slice(0, 2),
    ...withDefaultCommand(process.argv.slice(2)),
  ];

  await CommandFactory.run(
    CodometerCliModule,
    createCommandFactoryOptions({ logsToStandardError: true }),
  );
}

void main();
