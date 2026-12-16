import { ConfigurationModule as CodometerConfigurationModule } from "@codometer/input";
import { Module } from "@nestjs/common";

import { DiscoveryModule } from "../../../discovery/discovery.module";

import { ConfigurationListingService } from "./configuration-listing.service";

/**
 * Finds what a repository configures, ready to be rendered as a document.
 *
 * Codometer's configuration and discovery modules are imported, so the listing resolves files exactly as a measurement would.
 */
@Module({
  controllers: [],
  exports: [ConfigurationListingService],
  imports: [CodometerConfigurationModule, DiscoveryModule],
  providers: [ConfigurationListingService],
})
export class ConfigurationListingModule {}
