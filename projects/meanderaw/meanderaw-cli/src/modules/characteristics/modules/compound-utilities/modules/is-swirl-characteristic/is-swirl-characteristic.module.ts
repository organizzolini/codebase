import { Module } from "@nestjs/common";

import { BettiNumber0CountCharacteristicModule } from "../../../path-utilities/modules/betti-number-0-count-characteristic/betti-number-0-count-characteristic.module";
import { InflectionCountCharacteristicModule } from "../../../path-utilities/modules/inflection-count-characteristic/inflection-count-characteristic.module";
import { PointCharacteristicsModule } from "../../../submatrix-utilities/modules/point-utilities/point-characteristics.module";
import { RunUtilitiesModule } from "../../../submatrix-utilities/modules/run-utilities/run-utilities.module";
import { CompoundUtilitiesModule } from "../../compound-utilities.module";

import { IsSwirlCharacteristicService } from "./is-swirl-characteristic.service";
import { IsWhirlCharacteristicService } from "./is-whirl-characteristic.service";

/**
 * Provides and exports the whirl windings pattern characteristic evaluators.
 */
@Module({
  controllers: [],
  exports: [IsSwirlCharacteristicService, IsWhirlCharacteristicService],
  imports: [
    CompoundUtilitiesModule,
    PointCharacteristicsModule,
    RunUtilitiesModule,
    BettiNumber0CountCharacteristicModule,
    InflectionCountCharacteristicModule,
  ],
  providers: [IsSwirlCharacteristicService, IsWhirlCharacteristicService],
})
export class IsSwirlCharacteristicModule {}
