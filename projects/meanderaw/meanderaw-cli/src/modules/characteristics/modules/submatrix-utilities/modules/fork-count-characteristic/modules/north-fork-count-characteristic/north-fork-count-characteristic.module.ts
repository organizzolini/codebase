import { Module } from "@nestjs/common";

import { SubmatrixUtilitiesModule } from "../../../../submatrix-utilities.module";

import { NorthForkCountCharacteristicService } from "./north-fork-count-characteristic.service";
import { SouthForkCountCharacteristicService } from "./south-fork-count-characteristic.service";

/**
 * Provides and exports two directional fork count evaluators.
 */
@Module({
  controllers: [],
  exports: [
    NorthForkCountCharacteristicService,
    SouthForkCountCharacteristicService,
  ],
  imports: [SubmatrixUtilitiesModule],
  providers: [
    NorthForkCountCharacteristicService,
    SouthForkCountCharacteristicService,
  ],
})
export class NorthForkCountCharacteristicModule {}
