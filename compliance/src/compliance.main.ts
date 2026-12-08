import "reflect-metadata";
import { CommandFactory } from "nest-commander";

import { COMMAND_FACTORY_OPTIONS } from "./compliance.constants";
import { ComplianceModule } from "./compliance.module";

/** Starts the compliance command-line interface. */
async function main(): Promise<void> {
  await CommandFactory.run(ComplianceModule, COMMAND_FACTORY_OPTIONS);
}

void main();
