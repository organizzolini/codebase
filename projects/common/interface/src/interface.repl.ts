import "reflect-metadata";
import { repl } from "@nestjs/core";

import { MainModule } from "./interface.module";

/**
 * Opens a REPL on the root module.
 */
async function bootstrap(): Promise<void> {
  await repl(MainModule);
}

void bootstrap();
