import { Module } from "@nestjs/common";

import { BettiNumber0CountCharacteristicModule } from "../../../path-utilities/modules/betti-number-0-count-characteristic/betti-number-0-count-characteristic.module";
import { CrossCountCharacteristicModule } from "../../../submatrix-utilities/modules/cross-count-characteristic/cross-count-characteristic.module";
import { ForkCountCharacteristicModule } from "../../../submatrix-utilities/modules/fork-count-characteristic/fork-count-characteristic.module";
import { PointCharacteristicsModule } from "../../../submatrix-utilities/modules/point-utilities/point-characteristics.module";

import { IsForkCharacteristicService } from "./is-fork-characteristic.service";
import { IsPureTreeCharacteristicService } from "./is-pure-tree-characteristic.service";
import { IsArcadeCharacteristicModule } from "./modules/is-arcade-characteristic/is-arcade-characteristic.module";

/**
 * Provides and exports the tree junctions pattern characteristic evaluators.
 */
@Module({
  controllers: [],
  exports: [
    IsArcadeCharacteristicModule,
    IsForkCharacteristicService,
    IsPureTreeCharacteristicService,
  ],
  imports: [
    IsArcadeCharacteristicModule,
    CrossCountCharacteristicModule,
    ForkCountCharacteristicModule,
    PointCharacteristicsModule,
    BettiNumber0CountCharacteristicModule,
  ],
  providers: [IsForkCharacteristicService, IsPureTreeCharacteristicService],
})
export class IsForkCharacteristicModule {}
