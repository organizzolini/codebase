import { Module } from "@nestjs/common";

import { InstanceDiscoveryLocatingService } from "./instance-discovery-locating.service";

/**
 * Expands instance glob patterns into the paths they locate.
 */
@Module({
  controllers: [],
  exports: [InstanceDiscoveryLocatingService],
  imports: [],
  providers: [InstanceDiscoveryLocatingService],
})
export class InstanceDiscoveryLocatingModule {}
