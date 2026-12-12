import { Module } from "@nestjs/common";

import { TopologyCharacteristicsModule } from "../../../../../path/modules/topology/topology-characteristics.module";
import { TurnCharacteristicsModule } from "../../../../../path/modules/turn/turn-characteristics.module";
import { PointCharacteristicsModule } from "../../../../../submatrix/modules/point/point-characteristics.module";
import { RunCharacteristicsModule } from "../../../../../submatrix/modules/run/run-characteristics.module";
import { CompoundUtilitiesModule } from "../../../../compound-utilities.module";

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
    RunCharacteristicsModule,
    TopologyCharacteristicsModule,
    TurnCharacteristicsModule,
  ],
  providers: [IsSwirlCharacteristicService, IsWhirlCharacteristicService],
})
export class WhirlWindingsModule {}
