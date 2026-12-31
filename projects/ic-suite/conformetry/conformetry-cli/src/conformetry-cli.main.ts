#!/usr/bin/env node
// The bare bin name keeps `node_modules/.bin/conformetry` apart from `node_modules/conformetry`.
//
// The shebang lets the built entry run under plain `node`, since decorator metadata is already emitted.
// npm and pnpm set the executable bit on `bin` targets at install time.
import "reflect-metadata";
import { CommandFactory } from "nest-commander";

import { createCommandFactoryOptions } from "@codebase/observability";

import { ConformetryCliModule } from "./conformetry-cli.module";

/**
 * Bootstraps the NestJS command application.
 */
async function main(): Promise<void> {
  await CommandFactory.run(
    ConformetryCliModule,
    createCommandFactoryOptions({
      logsRefusals: true,
      logsToStandardError: true,
    }),
  );
}

void main();
