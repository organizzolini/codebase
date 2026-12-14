import { Module } from "@nestjs/common";

import { InstanceGroupModule } from "../instance-group/instance-group.module";
import { TemplateDiscoveryModule } from "../template-discovery/template-discovery.module";

import { InstanceDiscoveryService } from "./instance-discovery.service";
import { InstanceDiscoveryLocatingModule } from "./modules/instance-discovery-locating/instance-discovery-locating.module";
import { InstanceDiscoveryMatchingModule } from "./modules/instance-discovery-matching/instance-discovery-matching.module";

/**
 * Provides instance discovery: finding generated code, and deciding what
 * explains it.
 */
@Module({
  controllers: [],
  exports: [
    InstanceDiscoveryLocatingModule,
    InstanceDiscoveryMatchingModule,
    InstanceDiscoveryService,
  ],
  imports: [
    InstanceDiscoveryLocatingModule,
    InstanceDiscoveryMatchingModule,
    InstanceGroupModule,
    TemplateDiscoveryModule,
  ],
  providers: [InstanceDiscoveryService],
})
export class InstanceDiscoveryModule {}
