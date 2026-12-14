import {
  GenerationModule,
  TemplateDiscoveryModule,
  ValidationModule,
} from "@conformetry/core";
import { ConfigurationModule } from "@conformetry/input";
import { ReportingModule } from "@conformetry/output";
import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { AdapterModule } from "../adapter/adapter.module";
import { GeneratorModule } from "../generator/generator.module";
import { InstancesModule } from "../instances/instances.module";
import { OptionsModule } from "../options/options.module";
import { PathsModule } from "../paths/paths.module";
import { ProjectsModule } from "../projects/projects.module";
import { ScopeModule } from "../scope/scope.module";

import { PluginService } from "./plugin.service";

/**
 * Wires the generic conformetry packages into one Nx-facing service.
 *
 * The plugin owns no generation or validation logic of its own; it supplies
 * the Nx-shaped inputs — project roots, tags, a `Tree` — that the generic
 * packages cannot know about.
 */
@Module({
  controllers: [],
  exports: [
    AdapterModule,
    InstancesModule,
    ConfigurationModule,
    GeneratorModule,
    GenerationModule,
    LoggerModule,
    OptionsModule,
    PathsModule,
    PluginService,
    ProjectsModule,
    ReportingModule,
    ScopeModule,
    TemplateDiscoveryModule,
    ValidationModule,
  ],
  imports: [
    AdapterModule,
    InstancesModule,
    ConfigurationModule,
    GeneratorModule,
    GenerationModule,
    LoggerModule,
    OptionsModule,
    PathsModule,
    ProjectsModule,
    ReportingModule,
    ScopeModule,
    TemplateDiscoveryModule,
    ValidationModule,
  ],
  providers: [PluginService],
})
export class PluginModule {}
