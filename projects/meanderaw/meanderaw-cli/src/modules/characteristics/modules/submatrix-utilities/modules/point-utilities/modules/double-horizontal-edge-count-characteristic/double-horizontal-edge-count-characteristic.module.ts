import { Module } from "@nestjs/common";

import { SubmatrixUtilitiesModule } from "../../../../submatrix-utilities.module";
import { PointUtilitiesModule } from "../../point-utilities.module";

import { DoubleHorizontalEdgeCountCharacteristicService } from "./double-horizontal-edge-count-characteristic.service";
import { DoubleVerticalEdgeCountCharacteristicService } from "./double-vertical-edge-count-characteristic.service";
import { EdgeCountCharacteristicService } from "./edge-count-characteristic.service";

/**
 * Provides and exports DoubleHorizontalEdgeCountCharacteristicService, DoubleVerticalEdgeCountCharacteristicService, EdgeCountCharacteristicService. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [
    DoubleHorizontalEdgeCountCharacteristicService,
    DoubleVerticalEdgeCountCharacteristicService,
    EdgeCountCharacteristicService,
  ],
  imports: [PointUtilitiesModule, SubmatrixUtilitiesModule],
  providers: [
    DoubleHorizontalEdgeCountCharacteristicService,
    DoubleVerticalEdgeCountCharacteristicService,
    EdgeCountCharacteristicService,
  ],
})
export class DoubleHorizontalEdgeCountCharacteristicModule {}
