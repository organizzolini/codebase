import { Module } from "@nestjs/common";

import { ConfigurationSourcesService } from "./configuration-sources.service";

/**
 * Provides the lister of the files a configuration is made of.
 */
@Module({
  controllers: [],
  exports: [ConfigurationSourcesService],
  imports: [],
  providers: [ConfigurationSourcesService],
})
export class ConfigurationSourcesModule {}
