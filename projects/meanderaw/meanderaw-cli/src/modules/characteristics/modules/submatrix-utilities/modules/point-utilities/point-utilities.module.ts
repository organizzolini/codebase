import { Module } from "@nestjs/common";

import { SubmatrixUtilitiesModule } from "../../submatrix-utilities.module";

import { PointUtilitiesService } from "./point-utilities.service";

/**
 * Provides and exports PointUtilitiesService. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [PointUtilitiesService],
  imports: [SubmatrixUtilitiesModule],
  providers: [PointUtilitiesService],
})
export class PointUtilitiesModule {}
