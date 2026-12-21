import { Module } from "@nestjs/common";

import { BettiNumber0CountCharacteristicModule } from "../../../path-utilities/modules/betti-number-0-count-characteristic/betti-number-0-count-characteristic.module";
import { TileCrossingComponentDeltaCountCharacteristicModule } from "../../../path-utilities/modules/tile-crossing-component-delta-count-characteristic/tile-crossing-component-delta-count-characteristic.module";
import { CornerCountCharacteristicModule } from "../../../submatrix-utilities/modules/corner-count-characteristic/corner-count-characteristic.module";
import { CrossCountCharacteristicModule } from "../../../submatrix-utilities/modules/cross-count-characteristic/cross-count-characteristic.module";
import { ForkCountCharacteristicModule } from "../../../submatrix-utilities/modules/fork-count-characteristic/fork-count-characteristic.module";
import { PointCharacteristicsModule } from "../../../submatrix-utilities/modules/point-utilities/point-characteristics.module";
import { RunUtilitiesModule } from "../../../submatrix-utilities/modules/run-utilities/run-utilities.module";

import { IsCrossCharacteristicService } from "./is-cross-characteristic.service";
import { IsMeshCharacteristicService } from "./is-mesh-characteristic.service";

/**
 * Provides and exports the crossing junctions pattern characteristic evaluators. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [IsCrossCharacteristicService, IsMeshCharacteristicService],
  imports: [
    CornerCountCharacteristicModule,
    CrossCountCharacteristicModule,
    ForkCountCharacteristicModule,
    PointCharacteristicsModule,
    RunUtilitiesModule,
    TileCrossingComponentDeltaCountCharacteristicModule,
    BettiNumber0CountCharacteristicModule,
  ],
  providers: [IsCrossCharacteristicService, IsMeshCharacteristicService],
})
export class IsCrossCharacteristicModule {}
