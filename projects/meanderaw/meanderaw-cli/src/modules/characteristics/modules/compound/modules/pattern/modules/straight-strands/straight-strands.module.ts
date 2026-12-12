import { Module } from "@nestjs/common";

import { TopologyCharacteristicsModule } from "../../../../../path/modules/topology/topology-characteristics.module";
import { PointCharacteristicsModule } from "../../../../../submatrix/modules/point/point-characteristics.module";
import { RunCharacteristicsModule } from "../../../../../submatrix/modules/run/run-characteristics.module";

import { IsBarsCharacteristicService } from "./is-bars-characteristic.service";
import { IsDotsCharacteristicService } from "./is-dots-characteristic.service";
import { IsLinesCharacteristicService } from "./is-lines-characteristic.service";

/**
 * Provides and exports the straight strands pattern characteristic evaluators. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [
    IsBarsCharacteristicService,
    IsDotsCharacteristicService,
    IsLinesCharacteristicService,
  ],
  imports: [
    PointCharacteristicsModule,
    RunCharacteristicsModule,
    TopologyCharacteristicsModule,
  ],
  providers: [
    IsBarsCharacteristicService,
    IsDotsCharacteristicService,
    IsLinesCharacteristicService,
  ],
})
export class StraightStrandsModule {}
