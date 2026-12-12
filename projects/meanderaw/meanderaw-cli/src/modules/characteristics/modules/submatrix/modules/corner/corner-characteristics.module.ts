import { Module } from "@nestjs/common";

import { SubmatrixUtilitiesModule } from "../../submatrix-utilities.module";

import { CornerCountCharacteristicService } from "./corner-count-characteristic.service";
import { NorthCornerCountsModule } from "./modules/north-corner-counts/north-corner-counts.module";
import { SouthCornerCountsModule } from "./modules/south-corner-counts/south-corner-counts.module";

/**
 * Provides and exports every 1×1 corner characteristic evaluator — the four
 * orientations and their sum — as one group `CharacteristicsModule` imports
 * and re-exports.
 */
@Module({
  controllers: [],
  exports: [
    NorthCornerCountsModule,
    SouthCornerCountsModule,
    CornerCountCharacteristicService,
  ],
  imports: [
    NorthCornerCountsModule,
    SouthCornerCountsModule,
    SubmatrixUtilitiesModule,
  ],
  providers: [CornerCountCharacteristicService],
})
export class CornerCharacteristicsModule {}
