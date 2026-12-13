import { Module } from "@nestjs/common";

import { ConfigurationFileService } from "./configuration-file.service";

/**
 * Provides loading and validation of callidescope configuration files.
 *
 * A child of `ConfigurationModule`, imported by it and by its sibling
 * `ProjectConfigurationModule`. Nothing outside this package imports it.
 */
@Module({
  controllers: [],
  exports: [ConfigurationFileService],
  imports: [],
  providers: [ConfigurationFileService],
})
export class ConfigurationFileModule {}
