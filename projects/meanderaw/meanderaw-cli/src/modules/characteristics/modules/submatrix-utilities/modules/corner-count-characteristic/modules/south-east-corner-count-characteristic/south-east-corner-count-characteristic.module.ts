import { Module } from "@nestjs/common";

import { SubmatrixUtilitiesModule } from "../../../../submatrix-utilities.module";

import { SouthEastCornerCountCharacteristicService } from "./south-east-corner-count-characteristic.service";
import { SouthWestCornerCountCharacteristicService } from "./south-west-corner-count-characteristic.service";

/**
 * Provides and exports two directional corner count evaluators.
 */
@Module({
  controllers: [],
  exports: [
    SouthEastCornerCountCharacteristicService,
    SouthWestCornerCountCharacteristicService,
  ],
  imports: [SubmatrixUtilitiesModule],
  providers: [
    SouthEastCornerCountCharacteristicService,
    SouthWestCornerCountCharacteristicService,
  ],
})
export class SouthEastCornerCountCharacteristicModule {}
