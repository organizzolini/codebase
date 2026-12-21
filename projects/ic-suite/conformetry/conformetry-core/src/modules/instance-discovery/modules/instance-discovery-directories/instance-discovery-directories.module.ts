import { Module } from "@nestjs/common";

import { InstanceDiscoveryDirectoriesService } from "./instance-discovery-directories.service";

/**
 * Matches directories against instance glob patterns, including ones that
 * do not exist yet.
 */
@Module({
  controllers: [],
  exports: [InstanceDiscoveryDirectoriesService],
  imports: [],
  providers: [InstanceDiscoveryDirectoriesService],
})
export class InstanceDiscoveryDirectoriesModule {}
