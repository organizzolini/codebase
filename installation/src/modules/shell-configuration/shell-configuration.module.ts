import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";
import { ProcessesModule } from "@codebase/processes";

import { ShellConfigurationCommand } from "./shell-configuration.command";
import { ShellConfigurationService } from "./shell-configuration.service";

/** Provides the command that configures the shell's startup files. */
@Module({
  controllers: [],
  exports: [ShellConfigurationCommand, ShellConfigurationService],
  imports: [LoggerModule, ProcessesModule],
  providers: [ShellConfigurationCommand, ShellConfigurationService],
})
export class ShellConfigurationModule {}
