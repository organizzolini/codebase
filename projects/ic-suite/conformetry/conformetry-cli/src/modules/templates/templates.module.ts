import { RunModule } from "@conformetry/core";
import { ConfigurationModule } from "@conformetry/input";
import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { TemplatesCommand } from "./templates.command";

/**
 * Provides the templates command.
 */
@Module({
  controllers: [],
  exports: [TemplatesCommand],
  imports: [ConfigurationModule, LoggerModule, RunModule],
  providers: [TemplatesCommand],
})
export class TemplatesModule {}
