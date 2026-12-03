import "reflect-metadata";
import { repl } from "@nestjs/core";

import { InterfaceModule } from "./interface.module";

/**
 * Opens a REPL on the root module.
 */
async function bootstrap(): Promise<void> {
  await repl(InterfaceModule);
}

void bootstrap();
