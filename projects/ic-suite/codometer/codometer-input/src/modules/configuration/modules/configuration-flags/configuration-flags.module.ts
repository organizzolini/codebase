import { Module } from "@nestjs/common";

import { ConfigurationFlagsService } from "./configuration-flags.service";

/**
 * Provides the reader of the command-line flags a run is answered from.
 */
@Module({
  controllers: [],
  exports: [ConfigurationFlagsService],
  imports: [],
  providers: [ConfigurationFlagsService],
})
export class ConfigurationFlagsModule {}
