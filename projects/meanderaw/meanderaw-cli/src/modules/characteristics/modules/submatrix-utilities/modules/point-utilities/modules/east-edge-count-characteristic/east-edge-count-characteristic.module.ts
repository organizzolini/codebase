import { Module } from "@nestjs/common";

import { SubmatrixUtilitiesModule } from "../../../../submatrix-utilities.module";

import { EastEdgeCountCharacteristicService } from "./east-edge-count-characteristic.service";
import { WestEdgeCountCharacteristicService } from "./west-edge-count-characteristic.service";

/**
 * Provides and exports two directional edge count evaluators.
 */
@Module({
  controllers: [],
  exports: [
    EastEdgeCountCharacteristicService,
    WestEdgeCountCharacteristicService,
  ],
  imports: [SubmatrixUtilitiesModule],
  providers: [
    EastEdgeCountCharacteristicService,
    WestEdgeCountCharacteristicService,
  ],
})
export class EastEdgeCountCharacteristicModule {}
