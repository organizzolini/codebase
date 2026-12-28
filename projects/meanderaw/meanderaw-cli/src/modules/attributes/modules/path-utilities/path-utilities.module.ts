import { Module } from "@nestjs/common";

import { PathUtilitiesService } from "./path-utilities.service";

/**
 * Provides and exports the stateless `PathUtilitiesService` that
 * `PathCountAttributesService` reads strands and row touches through.
 */
@Module({
  controllers: [],
  exports: [PathUtilitiesService],
  imports: [],
  providers: [PathUtilitiesService],
})
export class PathUtilitiesModule {}
