import { Module } from "@nestjs/common";

import { ConfigurationService } from "./configuration.service";
import { ConfigurationFileModule } from "./modules/configuration-file/configuration-file.module";
import { InputModule } from "./modules/input/input.module";
import { ProjectConfigurationModule } from "./modules/project-configuration/project-configuration.module";
import { RunPlanModule } from "./modules/run-plan/run-plan.module";

/**
 * Provides the configuration layer's one public service.
 *
 * The four modules above supply the collaborators `ConfigurationService` is assembled from.
 * None of them is exported: a consumer outside this package injects
 * `ConfigurationService`, which is what makes this layer one entry point
 * rather than four.
 */
@Module({
  controllers: [],
  exports: [ConfigurationService],
  imports: [
    ConfigurationFileModule,
    InputModule,
    ProjectConfigurationModule,
    RunPlanModule,
  ],
  providers: [ConfigurationService],
})
export class ConfigurationModule {}
