import "reflect-metadata";
import { repl } from "@nestjs/core";

import { MainModule } from "./affirmancy-cli.module";

/** Starts an interactive NestJS REPL over the application module. */
async function bootstrap(): Promise<void> {
  await repl(MainModule);
}

void bootstrap();
