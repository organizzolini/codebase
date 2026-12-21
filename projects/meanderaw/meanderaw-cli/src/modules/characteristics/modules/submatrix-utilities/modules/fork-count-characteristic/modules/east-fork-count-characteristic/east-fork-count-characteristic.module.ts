import { Module } from "@nestjs/common";

import { SubmatrixUtilitiesModule } from "../../../../submatrix-utilities.module";

import { EastForkCountCharacteristicService } from "./east-fork-count-characteristic.service";
import { WestForkCountCharacteristicService } from "./west-fork-count-characteristic.service";

/**
 * Provides and exports two directional fork count evaluators.
 */
@Module({
  controllers: [],
  exports: [
    EastForkCountCharacteristicService,
    WestForkCountCharacteristicService,
  ],
  imports: [SubmatrixUtilitiesModule],
  providers: [
    EastForkCountCharacteristicService,
    WestForkCountCharacteristicService,
  ],
})
export class EastForkCountCharacteristicModule {}
