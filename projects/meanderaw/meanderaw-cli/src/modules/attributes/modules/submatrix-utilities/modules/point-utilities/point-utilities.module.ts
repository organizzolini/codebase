import { Module } from "@nestjs/common";

import { PointCountAttributesService } from "./point-count-attributes.service";
import { PointUtilitiesService } from "./point-utilities.service";

/**
 * Provides and exports PointUtilitiesService and the evaluators of every count
 * of single points.
 */
@Module({
  controllers: [],
  exports: [PointCountAttributesService, PointUtilitiesService],
  imports: [],
  providers: [PointCountAttributesService, PointUtilitiesService],
})
export class PointUtilitiesModule {}
