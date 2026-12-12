import { Module } from "@nestjs/common";

import { TopologyCharacteristicsModule } from "../../../../../../../path/modules/topology/topology-characteristics.module";
import { TurnCharacteristicsModule } from "../../../../../../../path/modules/turn/turn-characteristics.module";
import { CrossCharacteristicsModule } from "../../../../../../../submatrix/modules/cross/cross-characteristics.module";
import { ForkCharacteristicsModule } from "../../../../../../../submatrix/modules/fork/fork-characteristics.module";
import { PointCharacteristicsModule } from "../../../../../../../submatrix/modules/point/point-characteristics.module";
import { RunCharacteristicsModule } from "../../../../../../../submatrix/modules/run/run-characteristics.module";

import { IsArcadeCharacteristicService } from "./is-arcade-characteristic.service";
import { IsCombCharacteristicService } from "./is-comb-characteristic.service";

/**
 * Provides and exports the comb junctions pattern characteristic evaluators.
 */
@Module({
  controllers: [],
  exports: [IsArcadeCharacteristicService, IsCombCharacteristicService],
  imports: [
    CrossCharacteristicsModule,
    ForkCharacteristicsModule,
    PointCharacteristicsModule,
    RunCharacteristicsModule,
    TopologyCharacteristicsModule,
    TurnCharacteristicsModule,
  ],
  providers: [IsArcadeCharacteristicService, IsCombCharacteristicService],
})
export class CombJunctionsModule {}
