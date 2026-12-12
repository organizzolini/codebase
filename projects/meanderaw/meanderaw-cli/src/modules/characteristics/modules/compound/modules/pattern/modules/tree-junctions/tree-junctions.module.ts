import { Module } from "@nestjs/common";

import { TopologyCharacteristicsModule } from "../../../../../path/modules/topology/topology-characteristics.module";
import { CrossCharacteristicsModule } from "../../../../../submatrix/modules/cross/cross-characteristics.module";
import { ForkCharacteristicsModule } from "../../../../../submatrix/modules/fork/fork-characteristics.module";
import { PointCharacteristicsModule } from "../../../../../submatrix/modules/point/point-characteristics.module";

import { IsForkCharacteristicService } from "./is-fork-characteristic.service";
import { IsPureTreeCharacteristicService } from "./is-pure-tree-characteristic.service";
import { CombJunctionsModule } from "./modules/comb-junctions/comb-junctions.module";

/**
 * Provides and exports the tree junctions pattern characteristic evaluators.
 */
@Module({
  controllers: [],
  exports: [
    CombJunctionsModule,
    IsForkCharacteristicService,
    IsPureTreeCharacteristicService,
  ],
  imports: [
    CombJunctionsModule,
    CrossCharacteristicsModule,
    ForkCharacteristicsModule,
    PointCharacteristicsModule,
    TopologyCharacteristicsModule,
  ],
  providers: [IsForkCharacteristicService, IsPureTreeCharacteristicService],
})
export class TreeJunctionsModule {}
