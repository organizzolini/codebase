import { Module } from "@nestjs/common";

import { EndCharacteristicsModule } from "../../../../../path/modules/end/end-characteristics.module";
import { TileCrossingCharacteristicsModule } from "../../../../../path/modules/tile-crossing/tile-crossing-characteristics.module";
import { TopologyCharacteristicsModule } from "../../../../../path/modules/topology/topology-characteristics.module";
import { TurnCharacteristicsModule } from "../../../../../path/modules/turn/turn-characteristics.module";
import { PointCharacteristicsModule } from "../../../../../submatrix/modules/point/point-characteristics.module";
import { RunCharacteristicsModule } from "../../../../../submatrix/modules/run/run-characteristics.module";
import { CompoundUtilitiesModule } from "../../../../compound-utilities.module";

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
    EndCharacteristicsModule,
    PointCharacteristicsModule,
    RunCharacteristicsModule,
    TileCrossingCharacteristicsModule,
    TopologyCharacteristicsModule,
    TurnCharacteristicsModule,
  ],
  providers: [
    IsChainCharacteristicService,
    IsDoubleChainCharacteristicService,
    StrandUtilitiesService,
  ],
})
export class ChainWindingsModule {}
