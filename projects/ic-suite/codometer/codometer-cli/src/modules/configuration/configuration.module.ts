import { ConfigurationListingModule } from "@codometer/core";
import { ConfigurationModule as CodometerConfigurationModule } from "@codometer/input";
import { RenderConfigurationModule } from "@codometer/output";
import { Module } from "@nestjs/common";

import { ConfigurationCommand } from "./configuration.command";

/**
 * Wires the command that lists what a repository configures.
 *
 * Nothing but wiring. Reading the tree belongs to `@codometer/core` and
 * rendering what it found to `@codometer/output`; this module hands the
 * command the two it needs.
 */
@Module({
  controllers: [],
  exports: [ConfigurationCommand],
  imports: [
    CodometerConfigurationModule,
    ConfigurationListingModule,
    RenderConfigurationModule,
  ],
  providers: [ConfigurationCommand],
})
export class ConfigurationModule {}
