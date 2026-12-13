import "reflect-metadata";

import { repl } from "@nestjs/core";

import { EnumeruntCliModule } from "./enumerunt-cli.module";

async function bootstrap(): Promise<void> {
  await repl(EnumeruntCliModule);
}

void bootstrap();
