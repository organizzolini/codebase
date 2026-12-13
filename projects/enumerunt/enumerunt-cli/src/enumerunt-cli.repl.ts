import "reflect-metadata";
import { repl } from "@nestjs/core";

import { EnumeruntCliModule } from "./enumerunt-cli.module";

/** Starts an interactive NestJS REPL over the enumerunt modules. */
async function bootstrap(): Promise<void> {
  await repl(EnumeruntCliModule);
}

void bootstrap();
