import "reflect-metadata";
import { repl } from "@nestjs/core";

import { SempientorCliModule } from "./sempientor-cli.module";

/** Starts an interactive NestJS REPL over the application module. */
async function bootstrap(): Promise<void> {
  await repl(SempientorCliModule);
}

void bootstrap();
