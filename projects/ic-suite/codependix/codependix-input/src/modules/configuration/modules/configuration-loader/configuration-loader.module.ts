import { Module } from "@nestjs/common";

import { ConfigurationLoaderService } from "./configuration-loader.service";

/**
 * Provides the reader that answers what a codependix configuration file holds on disk.
 */
@Module({
  controllers: [],
  exports: [ConfigurationLoaderService],
  imports: [],
  providers: [ConfigurationLoaderService],
})
export class ConfigurationLoaderModule {}
