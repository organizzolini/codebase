import { Module } from "@nestjs/common";

import { SubmatrixUtilitiesModule } from "../../submatrix-utilities.module";

import { ForkCountCharacteristicService } from "./fork-count-characteristic.service";
import { EastForkCountCharacteristicModule } from "./modules/east-fork-count-characteristic/east-fork-count-characteristic.module";
import { NorthForkCountCharacteristicModule } from "./modules/north-fork-count-characteristic/north-fork-count-characteristic.module";

/**
 * Provides and exports every 1×1 fork characteristic evaluator — the four
 * orientations, named by stem, and their sum — as one group
 * `CharacteristicsModule` imports and re-exports.
 */
@Module({
  controllers: [],
  exports: [
    EastForkCountCharacteristicModule,
    NorthForkCountCharacteristicModule,
    ForkCountCharacteristicService,
  ],
  imports: [
    EastForkCountCharacteristicModule,
    NorthForkCountCharacteristicModule,
    SubmatrixUtilitiesModule,
  ],
  providers: [ForkCountCharacteristicService],
})
export class ForkCountCharacteristicModule {}
