import "reflect-metadata";
import { repl } from "@nestjs/core";

import { ConformetryCliModule } from "./conformetry-cli.module";

/** Starts an interactive NestJS REPL session for development and debugging. */
async function bootstrap(): Promise<void> {
  await repl(ConformetryCliModule);
}

void bootstrap();
