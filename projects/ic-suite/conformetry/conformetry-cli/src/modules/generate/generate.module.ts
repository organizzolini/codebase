import { GenerationModule } from "@conformetry/generation";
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
  imports: [ConfigurationModule, GenerationModule, LoggerModule],
  providers: [GenerateCommand],
})
export class GenerateModule {}
