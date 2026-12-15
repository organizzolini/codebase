import { RunModule } from "@conformetry/core";
import { ConfigurationModule } from "@conformetry/input";
import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { GenerateCommand } from "./generate.command";

/**
 * Provides the generate command.
 */
@Module({
  controllers: [],
  exports: [GenerateCommand],
  imports: [ConfigurationModule, LoggerModule, RunModule],
  providers: [GenerateCommand],
})
export class GenerateModule {}
