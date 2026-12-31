import "reflect-metadata";
import { CommandFactory } from "nest-commander";

import { createCommandFactoryOptions } from "@codebase/observability";

import { ComplianceModule } from "./compliance.module";

/** Starts the compliance command-line interface. */
async function main(): Promise<void> {
  await CommandFactory.run(ComplianceModule, createCommandFactoryOptions());
}

void main();
