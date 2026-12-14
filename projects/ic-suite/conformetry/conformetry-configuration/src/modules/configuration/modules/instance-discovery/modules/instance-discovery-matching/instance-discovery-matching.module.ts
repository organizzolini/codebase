import { Module } from "@nestjs/common";

import { RenderingModule } from "../../../../../rendering/rendering.module";
import { TemplateDiscoveryModule } from "../../../template-discovery/template-discovery.module";

import { InstanceDiscoveryMatchingService } from "./instance-discovery-matching.service";

/**
 * Decides which template explains each instance file.
 */
@Module({
  controllers: [],
  exports: [InstanceDiscoveryMatchingService],
  imports: [RenderingModule, TemplateDiscoveryModule],
  providers: [InstanceDiscoveryMatchingService],
})
export class InstanceDiscoveryMatchingModule {}
