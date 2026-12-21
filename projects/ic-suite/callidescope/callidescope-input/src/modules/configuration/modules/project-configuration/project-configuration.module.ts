import { Module } from "@nestjs/common";

import { ConfigurationFileModule } from "../configuration-file/configuration-file.module";

import { ProjectConfigurationService } from "./project-configuration.service";

/**
 * Provides the load of every traced project's own configuration file.
 */
@Module({
  controllers: [],
  exports: [ProjectConfigurationService],
  imports: [ConfigurationFileModule],
  providers: [ProjectConfigurationService],
})
export class ProjectConfigurationModule {}
