import { Module } from "@nestjs/common";

import { BettiNumber0CountCharacteristicModule } from "../../../path-utilities/modules/betti-number-0-count-characteristic/betti-number-0-count-characteristic.module";
import { PointCharacteristicsModule } from "../../../submatrix-utilities/modules/point-utilities/point-characteristics.module";
import { RunUtilitiesModule } from "../../../submatrix-utilities/modules/run-utilities/run-utilities.module";

import { IsBarsCharacteristicService } from "./is-bars-characteristic.service";
import { IsDotsCharacteristicService } from "./is-dots-characteristic.service";
import { IsLinesCharacteristicService } from "./is-lines-characteristic.service";

/**
 * Provides and exports the straight strands pattern characteristic evaluators. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [
    IsBarsCharacteristicService,
    IsDotsCharacteristicService,
    IsLinesCharacteristicService,
  ],
  imports: [
    PointCharacteristicsModule,
    RunUtilitiesModule,
    BettiNumber0CountCharacteristicModule,
  ],
  providers: [
    IsBarsCharacteristicService,
    IsDotsCharacteristicService,
    IsLinesCharacteristicService,
  ],
})
export class IsBarsCharacteristicModule {}
