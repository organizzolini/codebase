import { Module } from "@nestjs/common";

import { SubmatrixUtilitiesModule } from "../../../../submatrix-utilities.module";
import { PointUtilitiesModule } from "../../point-utilities.module";

import { DoubleHorizontalEdgeCountAttributeService } from "./double-horizontal-edge-count-attribute.service";
import { DoubleVerticalEdgeCountAttributeService } from "./double-vertical-edge-count-attribute.service";
import { EdgeCountAttributeService } from "./edge-count-attribute.service";

/**
 * Provides and exports DoubleHorizontalEdgeCountAttributeService, DoubleVerticalEdgeCountAttributeService, EdgeCountAttributeService. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [
    DoubleHorizontalEdgeCountAttributeService,
    DoubleVerticalEdgeCountAttributeService,
    EdgeCountAttributeService,
  ],
  imports: [PointUtilitiesModule, SubmatrixUtilitiesModule],
  providers: [
    DoubleHorizontalEdgeCountAttributeService,
    DoubleVerticalEdgeCountAttributeService,
    EdgeCountAttributeService,
  ],
})
export class DoubleHorizontalEdgeCountAttributeModule {}
