import { Module } from "@nestjs/common";

import { SubmatrixUtilitiesModule } from "../../../../submatrix-utilities.module";

import { NorthEastCornerCountCharacteristicService } from "./north-east-corner-count-characteristic.service";
import { NorthWestCornerCountCharacteristicService } from "./north-west-corner-count-characteristic.service";

/**
 * Provides and exports two directional corner count evaluators.
 */
@Module({
  controllers: [],
  exports: [
    NorthEastCornerCountCharacteristicService,
    NorthWestCornerCountCharacteristicService,
  ],
  imports: [SubmatrixUtilitiesModule],
  providers: [
    NorthEastCornerCountCharacteristicService,
    NorthWestCornerCountCharacteristicService,
  ],
})
export class NorthEastCornerCountCharacteristicModule {}
