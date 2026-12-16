import { Module } from "@nestjs/common";

import { InputModule } from "../input/input.module";
import { OverrideResolutionModule } from "../override-resolution/override-resolution.module";

import { ConfigurationService } from "./configuration.service";
import { ConfigurationLoaderModule } from "./modules/configuration-loader/configuration-loader.module";
import { FlagResolutionModule } from "./modules/flag-resolution/flag-resolution.module";

/**
 * Provides everything one run is configured by: the configuration file, the command line over it,
 * and each project's own output. `ConfigurationService` is the only export; the rest are its own
 * submodules, so one place answers what a run does.
 */
@Module({
  controllers: [],
  exports: [ConfigurationService],
  imports: [
    ConfigurationLoaderModule,
    FlagResolutionModule,
    InputModule,
    OverrideResolutionModule,
  ],
  providers: [ConfigurationService],
})
export class ConfigurationModule {}
