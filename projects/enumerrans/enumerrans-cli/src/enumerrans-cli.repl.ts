import "reflect-metadata";
import { repl } from "@nestjs/core";

import { EnumerransCliModule } from "./enumerrans-cli.module";

/** Starts an interactive NestJS REPL over the enumerrans modules. */
async function bootstrap(): Promise<void> {
  await repl(EnumerransCliModule);
}

void bootstrap();
