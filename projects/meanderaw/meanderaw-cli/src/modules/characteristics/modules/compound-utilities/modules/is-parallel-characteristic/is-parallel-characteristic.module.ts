import { Module } from "@nestjs/common";

import { InflectionCountCharacteristicModule } from "../../../path-utilities/modules/inflection-count-characteristic/inflection-count-characteristic.module";
import { PointCharacteristicsModule } from "../../../submatrix-utilities/modules/point-utilities/point-characteristics.module";
import { CompoundUtilitiesModule } from "../../compound-utilities.module";
import { IsClosedLoopCharacteristicModule } from "../is-closed-loop-characteristic/is-closed-loop-characteristic.module";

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
    IsClosedLoopCharacteristicModule,
    InflectionCountCharacteristicModule,
  ],
  providers: [
    IsParallelCharacteristicService,
    IsSnakeCharacteristicService,
    IsWaterfallsCharacteristicService,
  ],
})
export class IsParallelCharacteristicModule {}
