import { Module } from "@nestjs/common";

import { ConfigurationLoaderService } from "./configuration-loader.service";

/**
 * Provides the reader of a configuration file.
 */
@Module({
  controllers: [],
  exports: [ConfigurationLoaderService],
  imports: [],
  providers: [ConfigurationLoaderService],
})
export class ConfigurationLoaderModule {}
