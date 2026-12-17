import { Module } from "@nestjs/common";

import { BettiNumber0CountCharacteristicModule } from "../../../../../path-utilities/modules/betti-number-0-count-characteristic/betti-number-0-count-characteristic.module";
import { InflectionCountCharacteristicModule } from "../../../../../path-utilities/modules/inflection-count-characteristic/inflection-count-characteristic.module";
import { CrossCountCharacteristicModule } from "../../../../../submatrix-utilities/modules/cross-count-characteristic/cross-count-characteristic.module";
import { ForkCountCharacteristicModule } from "../../../../../submatrix-utilities/modules/fork-count-characteristic/fork-count-characteristic.module";
import { PointCharacteristicsModule } from "../../../../../submatrix-utilities/modules/point-utilities/point-characteristics.module";
import { RunUtilitiesModule } from "../../../../../submatrix-utilities/modules/run-utilities/run-utilities.module";

import { IsArcadeCharacteristicService } from "./is-arcade-characteristic.service";
import { IsCombCharacteristicService } from "./is-comb-characteristic.service";

/**
 * Provides and exports the comb junctions pattern characteristic evaluators.
 */
@Module({
  controllers: [],
  exports: [IsArcadeCharacteristicService, IsCombCharacteristicService],
  imports: [
    CrossCountCharacteristicModule,
    ForkCountCharacteristicModule,
    PointCharacteristicsModule,
    RunUtilitiesModule,
    BettiNumber0CountCharacteristicModule,
    InflectionCountCharacteristicModule,
  ],
  providers: [IsArcadeCharacteristicService, IsCombCharacteristicService],
})
export class IsArcadeCharacteristicModule {}
