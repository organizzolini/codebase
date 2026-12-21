import { Module } from "@nestjs/common";

import { SubmatrixUtilitiesModule } from "../../submatrix-utilities.module";

import { CornerCountCharacteristicService } from "./corner-count-characteristic.service";
import { NorthEastCornerCountCharacteristicModule } from "./modules/north-east-corner-count-characteristic/north-east-corner-count-characteristic.module";
import { SouthEastCornerCountCharacteristicModule } from "./modules/south-east-corner-count-characteristic/south-east-corner-count-characteristic.module";

/**
 * Provides and exports every 1×1 corner characteristic evaluator — the four
 * orientations and their sum — as one group `CharacteristicsModule` imports
 * and re-exports.
 */
@Module({
  controllers: [],
  exports: [
    NorthEastCornerCountCharacteristicModule,
    SouthEastCornerCountCharacteristicModule,
    CornerCountCharacteristicService,
  ],
  imports: [
    NorthEastCornerCountCharacteristicModule,
    SouthEastCornerCountCharacteristicModule,
    SubmatrixUtilitiesModule,
  ],
  providers: [CornerCountCharacteristicService],
})
export class CornerCountCharacteristicModule {}
