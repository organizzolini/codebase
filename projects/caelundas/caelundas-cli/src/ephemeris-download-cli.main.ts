import "reflect-metadata";
import { CommandFactory } from "nest-commander";

import { createCommandFactoryOptions } from "./caelundas-cli.constants";
import { EphemerisDownloadCliModule } from "./modules/ephemeris-download/modules/ephemeris-download-cli/ephemeris-download-cli.module";

/** Bootstraps the ephemeris download application. */
async function main(): Promise<void> {
  await CommandFactory.run(
    EphemerisDownloadCliModule,
    createCommandFactoryOptions(),
  );
}

void main();
