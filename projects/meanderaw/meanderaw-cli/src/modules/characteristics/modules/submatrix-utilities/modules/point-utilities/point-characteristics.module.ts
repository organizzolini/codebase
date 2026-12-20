import { Module } from "@nestjs/common";

import { DensityCharacteristicModule } from "./modules/density-characteristic/density-characteristic.module";
import { DoubleHorizontalEdgeCountCharacteristicModule } from "./modules/double-horizontal-edge-count-characteristic/double-horizontal-edge-count-characteristic.module";
import { EastEdgeCountCharacteristicModule } from "./modules/east-edge-count-characteristic/east-edge-count-characteristic.module";
import { NorthEdgeCountCharacteristicModule } from "./modules/north-edge-count-characteristic/north-edge-count-characteristic.module";
import { PointUtilitiesModule } from "./point-utilities.module";

/**
 * Provides and exports every 1×1 point characteristic evaluator — bare
 * points, straight and directional edges, and the grid-wide edge, ink, and
 * density tallies read from the same points — as one group
 * `CharacteristicsModule` imports and re-exports.
 */
@Module({
  controllers: [],
  exports: [
    DensityCharacteristicModule,
    DoubleHorizontalEdgeCountCharacteristicModule,
    EastEdgeCountCharacteristicModule,
    NorthEdgeCountCharacteristicModule,
    PointUtilitiesModule,
  ],
  imports: [
    DensityCharacteristicModule,
    DoubleHorizontalEdgeCountCharacteristicModule,
    EastEdgeCountCharacteristicModule,
    NorthEdgeCountCharacteristicModule,
    PointUtilitiesModule,
  ],
  providers: [],
})
export class PointCharacteristicsModule {}
