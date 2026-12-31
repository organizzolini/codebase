import "reflect-metadata";
import { CommandFactory } from "nest-commander";

import { createCommandFactoryOptions } from "@codebase/observability";

import { EphemerisDownloadCliModule } from "./ephemeris-download-cli.module";

/** Bootstraps the ephemeris download application. */
async function main(): Promise<void> {
  await CommandFactory.run(
    EphemerisDownloadCliModule,
    createCommandFactoryOptions(),
  );
}

void main();
