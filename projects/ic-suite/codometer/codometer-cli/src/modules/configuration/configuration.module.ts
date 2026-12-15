import { RunModule } from "@codometer/core";
import { ConfigurationModule as CodometerConfigurationModule } from "@codometer/input";
import { Module } from "@nestjs/common";

import { ConfigurationCommand } from "./configuration.command";

/**
 * Wires the command that lists what a repository configures.
 *
 * Nothing but wiring. Reading the tree and rendering what it found belong to
 * `@codometer/core`; this module hands the command the run it asks for.
 */
@Module({
  controllers: [],
  exports: [ConfigurationCommand],
  imports: [CodometerConfigurationModule, RunModule],
  providers: [ConfigurationCommand],
})
export class ConfigurationModule {}
