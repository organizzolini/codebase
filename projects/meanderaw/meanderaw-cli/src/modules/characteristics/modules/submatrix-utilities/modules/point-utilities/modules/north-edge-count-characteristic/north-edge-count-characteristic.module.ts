import { Module } from "@nestjs/common";

import { SubmatrixUtilitiesModule } from "../../../../submatrix-utilities.module";

import { NorthEdgeCountCharacteristicService } from "./north-edge-count-characteristic.service";
import { SouthEdgeCountCharacteristicService } from "./south-edge-count-characteristic.service";

/**
 * Provides and exports two directional edge count evaluators.
 */
@Module({
  controllers: [],
  exports: [
    NorthEdgeCountCharacteristicService,
    SouthEdgeCountCharacteristicService,
  ],
  imports: [SubmatrixUtilitiesModule],
  providers: [
    NorthEdgeCountCharacteristicService,
    SouthEdgeCountCharacteristicService,
  ],
})
export class NorthEdgeCountCharacteristicModule {}
