import "reflect-metadata";
import { repl } from "@nestjs/core";

import { CodometerCliModule } from "./codometer-cli.module";

/**
 * Starts the NestJS REPL for the codometer application.
 */
async function bootstrap(): Promise<void> {
  await repl(CodometerCliModule);
}

void bootstrap();
