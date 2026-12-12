import { Module } from "@nestjs/common";

import { TileCrossingCharacteristicsModule } from "../../../../../path/modules/tile-crossing/tile-crossing-characteristics.module";
import { TopologyCharacteristicsModule } from "../../../../../path/modules/topology/topology-characteristics.module";
import { CornerCharacteristicsModule } from "../../../../../submatrix/modules/corner/corner-characteristics.module";
import { CrossCharacteristicsModule } from "../../../../../submatrix/modules/cross/cross-characteristics.module";
import { ForkCharacteristicsModule } from "../../../../../submatrix/modules/fork/fork-characteristics.module";
import { PointCharacteristicsModule } from "../../../../../submatrix/modules/point/point-characteristics.module";
import { RunCharacteristicsModule } from "../../../../../submatrix/modules/run/run-characteristics.module";

import { IsCrossCharacteristicService } from "./is-cross-characteristic.service";
import { IsMeshCharacteristicService } from "./is-mesh-characteristic.service";

/**
 * Provides and exports the crossing junctions pattern characteristic evaluators. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [IsCrossCharacteristicService, IsMeshCharacteristicService],
  imports: [
    CornerCharacteristicsModule,
    CrossCharacteristicsModule,
    ForkCharacteristicsModule,
    PointCharacteristicsModule,
    RunCharacteristicsModule,
    TileCrossingCharacteristicsModule,
    TopologyCharacteristicsModule,
  ],
  providers: [IsCrossCharacteristicService, IsMeshCharacteristicService],
})
export class CrossingJunctionsModule {}
