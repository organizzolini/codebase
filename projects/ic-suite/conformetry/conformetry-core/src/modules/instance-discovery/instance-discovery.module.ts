import { Module } from "@nestjs/common";

import { TemplateDiscoveryModule } from "../template-discovery/template-discovery.module";

import { InstanceDiscoveryService } from "./instance-discovery.service";
import { InstanceDiscoveryDirectoriesModule } from "./modules/instance-discovery-directories/instance-discovery-directories.module";
import { InstanceDiscoveryLocatingModule } from "./modules/instance-discovery-locating/instance-discovery-locating.module";
import { InstanceDiscoveryMatchingModule } from "./modules/instance-discovery-matching/instance-discovery-matching.module";
import { InstanceGroupModule } from "./modules/instance-group/instance-group.module";

/**
 * Provides instance discovery: finding generated code, and deciding what
 * explains it.
 *
 * Re-exports `TemplateDiscoveryModule`, because every answer this module gives
 * is stated in terms of a `TemplateDefinition` — a caller that can match
 * instances but cannot read a template folder has half an API.
 */
@Module({
  controllers: [],
  exports: [
    InstanceDiscoveryDirectoriesModule,
    InstanceDiscoveryLocatingModule,
    InstanceDiscoveryMatchingModule,
    InstanceDiscoveryService,
    TemplateDiscoveryModule,
  ],
  imports: [
    InstanceDiscoveryDirectoriesModule,
    InstanceDiscoveryLocatingModule,
    InstanceDiscoveryMatchingModule,
    InstanceGroupModule,
    TemplateDiscoveryModule,
  ],
  providers: [InstanceDiscoveryService],
})
export class InstanceDiscoveryModule {}
