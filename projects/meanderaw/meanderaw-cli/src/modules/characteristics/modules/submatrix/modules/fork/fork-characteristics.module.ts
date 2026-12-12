import { Module } from "@nestjs/common";

import { SubmatrixUtilitiesModule } from "../../submatrix-utilities.module";

import { ForkCountCharacteristicService } from "./fork-count-characteristic.service";
import { HorizontalForkCountsModule } from "./modules/horizontal-fork-counts/horizontal-fork-counts.module";
import { VerticalForkCountsModule } from "./modules/vertical-fork-counts/vertical-fork-counts.module";

/**
 * Provides and exports every 1×1 fork characteristic evaluator — the four
 * orientations, named by stem, and their sum — as one group
 * `CharacteristicsModule` imports and re-exports.
 */
@Module({
  controllers: [],
  exports: [
    HorizontalForkCountsModule,
    VerticalForkCountsModule,
    ForkCountCharacteristicService,
  ],
  imports: [
    HorizontalForkCountsModule,
    VerticalForkCountsModule,
    SubmatrixUtilitiesModule,
  ],
  providers: [ForkCountCharacteristicService],
})
export class ForkCharacteristicsModule {}
