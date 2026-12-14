import { ValidationModule } from "@conformetry/core";
import { ConfigurationModule } from "@conformetry/input";
import { ReportingModule } from "@conformetry/output";
import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { ValidateCommand } from "./validate.command";

/**
 * Provides the validate command.
 */
@Module({
  controllers: [],
  exports: [ValidateCommand],
  imports: [
    ConfigurationModule,
    LoggerModule,
    ReportingModule,
    ValidationModule,
  ],
  providers: [ValidateCommand],
})
export class ValidateModule {}
