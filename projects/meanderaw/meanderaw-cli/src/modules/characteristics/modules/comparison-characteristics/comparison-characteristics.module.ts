import { Module } from "@nestjs/common";

import { BettiNumber0CountCharacteristicModule } from "../path-utilities/modules/betti-number-0-count-characteristic/betti-number-0-count-characteristic.module";
import { InflectionCountCharacteristicModule } from "../path-utilities/modules/inflection-count-characteristic/inflection-count-characteristic.module";
import { ReversesAtItsTightestTurnCharacteristicModule } from "../path-utilities/modules/reverses-at-its-tightest-turn-characteristic/reverses-at-its-tightest-turn-characteristic.module";
import { TileCrossingComponentDeltaCountCharacteristicModule } from "../path-utilities/modules/tile-crossing-component-delta-count-characteristic/tile-crossing-component-delta-count-characteristic.module";
import { ForkCountCharacteristicModule } from "../submatrix-utilities/modules/fork-count-characteristic/fork-count-characteristic.module";
import { PointCharacteristicsModule } from "../submatrix-utilities/modules/point-utilities/point-characteristics.module";
import { RunUtilitiesModule } from "../submatrix-utilities/modules/run-utilities/run-utilities.module";

import { ComparisonCharacteristicsService } from "./comparison-characteristics.service";

/**
 * Provides and exports the evaluators comparing a meander's measured attributes, importing the groups that measure them.
 */
@Module({
  controllers: [],
  exports: [ComparisonCharacteristicsService],
  imports: [
    BettiNumber0CountCharacteristicModule,
    InflectionCountCharacteristicModule,
    ReversesAtItsTightestTurnCharacteristicModule,
    TileCrossingComponentDeltaCountCharacteristicModule,
    ForkCountCharacteristicModule,
    PointCharacteristicsModule,
    RunUtilitiesModule,
  ],
  providers: [ComparisonCharacteristicsService],
})
export class ComparisonCharacteristicsModule {}
