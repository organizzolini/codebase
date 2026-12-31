#!/usr/bin/env node
// The shebang makes the built `src/callidescope-cli.main.js` runnable as `bin` under bare node.
// Decorator metadata is already emitted (configuration/tsconfig.json), so no loader is needed.
import "reflect-metadata";
import { CommandFactory } from "nest-commander";

import { createCommandFactoryOptions } from "@codebase/observability";

import { CallidescopeCliModule } from "./callidescope-cli.module";

/**
 * Bootstraps the CLI. nest-commander's default handler leaves the exit code at zero,
 * so errors are routed to `serviceErrorHandler`.
 */
async function main(): Promise<void> {
  await CommandFactory.run(
    CallidescopeCliModule,
    createCommandFactoryOptions({ logsToStandardError: true }),
  );
}

void main();
