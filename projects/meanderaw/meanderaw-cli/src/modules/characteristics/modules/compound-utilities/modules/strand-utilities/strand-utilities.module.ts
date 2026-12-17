import { Module } from "@nestjs/common";

import { BettiNumber0CountCharacteristicModule } from "../../../path-utilities/modules/betti-number-0-count-characteristic/betti-number-0-count-characteristic.module";
import { EndUtilitiesModule } from "../../../path-utilities/modules/end-utilities/end-utilities.module";
import { InflectionCountCharacteristicModule } from "../../../path-utilities/modules/inflection-count-characteristic/inflection-count-characteristic.module";
import { TileCrossingComponentDeltaCountCharacteristicModule } from "../../../path-utilities/modules/tile-crossing-component-delta-count-characteristic/tile-crossing-component-delta-count-characteristic.module";
import { PointCharacteristicsModule } from "../../../submatrix-utilities/modules/point-utilities/point-characteristics.module";
import { RunUtilitiesModule } from "../../../submatrix-utilities/modules/run-utilities/run-utilities.module";
import { CompoundUtilitiesModule } from "../../compound-utilities.module";

import { IsChainCharacteristicService } from "./is-chain-characteristic.service";
import { IsDoubleChainCharacteristicService } from "./is-double-chain-characteristic.service";
import { StrandUtilitiesService } from "./strand-utilities.service";

/**
 * Provides and exports the chain windings pattern characteristic evaluators. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [
    IsChainCharacteristicService,
    IsDoubleChainCharacteristicService,
    StrandUtilitiesService,
  ],
  imports: [
    CompoundUtilitiesModule,
    EndUtilitiesModule,
    PointCharacteristicsModule,
    RunUtilitiesModule,
    TileCrossingComponentDeltaCountCharacteristicModule,
    BettiNumber0CountCharacteristicModule,
    InflectionCountCharacteristicModule,
  ],
  providers: [
    IsChainCharacteristicService,
    IsDoubleChainCharacteristicService,
    StrandUtilitiesService,
  ],
})
export class StrandUtilitiesModule {}
