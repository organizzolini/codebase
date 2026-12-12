import { Module } from "@nestjs/common";

import { TurnCharacteristicsModule } from "../../../../../path/modules/turn/turn-characteristics.module";
import { PointCharacteristicsModule } from "../../../../../submatrix/modules/point/point-characteristics.module";
import { CompoundUtilitiesModule } from "../../../../compound-utilities.module";
import { StructureCharacteristicsModule } from "../../../structure/structure-characteristics.module";

import { IsParallelCharacteristicService } from "./is-parallel-characteristic.service";
import { IsSnakeCharacteristicService } from "./is-snake-characteristic.service";
import { IsWaterfallsCharacteristicService } from "./is-waterfalls-characteristic.service";

/**
 * Provides and exports the bent strands pattern characteristic evaluators. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [
    IsParallelCharacteristicService,
    IsSnakeCharacteristicService,
    IsWaterfallsCharacteristicService,
  ],
  imports: [
    CompoundUtilitiesModule,
    PointCharacteristicsModule,
    StructureCharacteristicsModule,
    TurnCharacteristicsModule,
  ],
  providers: [
    IsParallelCharacteristicService,
    IsSnakeCharacteristicService,
    IsWaterfallsCharacteristicService,
  ],
})
export class BentStrandsModule {}
