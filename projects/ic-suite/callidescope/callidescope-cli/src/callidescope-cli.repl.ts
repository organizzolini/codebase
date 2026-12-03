import "reflect-metadata";
import { repl } from "@nestjs/core";

import { CallidescopeCliModule } from "./callidescope-cli.module";

/**
 * Starts the NestJS REPL for the callidescope application.
 */
async function bootstrap(): Promise<void> {
  await repl(CallidescopeCliModule);
}

void bootstrap();
