import { Module } from "@nestjs/common";

import { SubmatrixUtilitiesModule } from "../../../../submatrix-utilities.module";

import { EastEdgeCountCharacteristicService } from "./east-edge-count-characteristic.service";
import { NorthEdgeCountCharacteristicService } from "./north-edge-count-characteristic.service";
import { SouthEdgeCountCharacteristicService } from "./south-edge-count-characteristic.service";
import { WestEdgeCountCharacteristicService } from "./west-edge-count-characteristic.service";

/**
 * Provides and exports EastEdgeCountCharacteristicService, NorthEdgeCountCharacteristicService, SouthEdgeCountCharacteristicService, WestEdgeCountCharacteristicService. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [
    EastEdgeCountCharacteristicService,
    NorthEdgeCountCharacteristicService,
    SouthEdgeCountCharacteristicService,
    WestEdgeCountCharacteristicService,
  ],
  imports: [SubmatrixUtilitiesModule],
  providers: [
    EastEdgeCountCharacteristicService,
    NorthEdgeCountCharacteristicService,
    SouthEdgeCountCharacteristicService,
    WestEdgeCountCharacteristicService,
  ],
})
export class EastEdgeCountCharacteristicModule {}
