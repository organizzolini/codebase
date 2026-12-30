import { RunModule, TemplateDiscoveryModule } from "@conformetry/core";
import { ConfigurationModule } from "@conformetry/input";
import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { AdapterModule } from "../adapter/adapter.module";
import { GeneratorModule } from "../generator/generator.module";
import { InstancesModule } from "../instances/instances.module";
import { OptionsModule } from "../options/options.module";
import { PathsModule } from "../paths/paths.module";
import { ScopeModule } from "../scope/scope.module";

import { CacheInputsModule } from "./modules/cache-inputs/cache-inputs.module";
import { ProjectsModule } from "./modules/projects/projects.module";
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
    CacheInputsModule,
    InstancesModule,
    ConfigurationModule,
    GeneratorModule,
    LoggerModule,
    OptionsModule,
    PathsModule,
    PluginService,
    ProjectsModule,
    RunModule,
    ScopeModule,
    TemplateDiscoveryModule,
  ],
  imports: [
    AdapterModule,
    CacheInputsModule,
    InstancesModule,
    ConfigurationModule,
    GeneratorModule,
    LoggerModule,
    OptionsModule,
    PathsModule,
    ProjectsModule,
    RunModule,
    ScopeModule,
    TemplateDiscoveryModule,
  ],
  providers: [PluginService],
})
export class PluginModule {}
