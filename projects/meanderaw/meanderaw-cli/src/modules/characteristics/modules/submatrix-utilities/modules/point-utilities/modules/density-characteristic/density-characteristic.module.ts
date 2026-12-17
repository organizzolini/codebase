import { Module } from "@nestjs/common";

import { SubmatrixUtilitiesModule } from "../../../../submatrix-utilities.module";
import { PointUtilitiesModule } from "../../point-utilities.module";

import { DensityCharacteristicService } from "./density-characteristic.service";
import { DotCountCharacteristicService } from "./dot-count-characteristic.service";
import { InkPointCountCharacteristicService } from "./ink-point-count-characteristic.service";

/**
 * Provides and exports DensityCharacteristicService, DotCountCharacteristicService, InkPointCountCharacteristicService. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [
    DensityCharacteristicService,
    DotCountCharacteristicService,
    InkPointCountCharacteristicService,
  ],
  imports: [PointUtilitiesModule, SubmatrixUtilitiesModule],
  providers: [
    DensityCharacteristicService,
    DotCountCharacteristicService,
    InkPointCountCharacteristicService,
  ],
})
export class DensityCharacteristicModule {}
