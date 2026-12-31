import {
  InstanceDiscoveryModule,
  InstanceGroupModule,
  ParentModule,
} from "@conformetry/core";
import { ConfigurationModule } from "@conformetry/input";
import { Module } from "@nestjs/common";

import { InstancesModule } from "../instances/instances.module";
import { ProjectsModule } from "../plugin/modules/projects/projects.module";
import { ScopeModule } from "../scope/scope.module";

import { PatternsModule } from "./modules/patterns/patterns.module";
import { PathsService } from "./paths.service";

/**
 * Provides discovery of where a generator writes.
 *
 * Depends on the instances module rather than globbing again, so the module
 * folders generation places code beside are exactly the ones validation
 * checks — the two cannot disagree about what a module is.
 */
@Module({
  controllers: [],
  exports: [
    InstancesModule,
    ConfigurationModule,
    InstanceDiscoveryModule,
    InstanceGroupModule,
    ParentModule,
    PatternsModule,
    PathsService,
    ProjectsModule,
    ScopeModule,
  ],
  imports: [
    InstancesModule,
    ConfigurationModule,
    InstanceDiscoveryModule,
    InstanceGroupModule,
    ParentModule,
    PatternsModule,
    ProjectsModule,
    ScopeModule,
  ],
  providers: [PathsService],
})
export class PathsModule {}
