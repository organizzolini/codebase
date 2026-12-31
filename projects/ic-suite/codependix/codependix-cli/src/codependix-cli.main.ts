#!/usr/bin/env node
// The shebang makes the emitted main.js runnable as this package's bin; TypeScript copies it through.
// Decorator metadata is in the output, so a bare node runs it with no loader. The executable bit
// is set by npm and pnpm at install time.
import "reflect-metadata";
// NestJS 12 is ES modules with cycles, which some Node versions, 22.15 and 24.0 among them, cannot
// `require`, as `nest-commander` does, unless they have run already.
import "@nestjs/core";
import { CommandFactory } from "nest-commander";

import { createCommandFactoryOptions } from "@codebase/observability";

import { CodependixCliModule } from "./codependix-cli.module";

/**
 * Bootstraps the CLI, logging to stderr since stdout is the result. It ends the process, which a
 * measured project's server would keep alive.
 */
async function main(): Promise<void> {
  await CommandFactory.run(
    CodependixCliModule,
    createCommandFactoryOptions({ logsToStandardError: true }),
  );
  // Written once everything before it is, so a pipe loses nothing.
  process.stdout.write("", () => {
    process.exit();
  });
}

void main();
