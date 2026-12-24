import { Module } from "@nestjs/common";

import { DensityAttributeModule } from "./modules/density-attribute/density-attribute.module";
import { DoubleHorizontalEdgeCountAttributeModule } from "./modules/double-horizontal-edge-count-attribute/double-horizontal-edge-count-attribute.module";
import { EastEdgeCountAttributeModule } from "./modules/east-edge-count-attribute/east-edge-count-attribute.module";
import { NorthEdgeCountAttributeModule } from "./modules/north-edge-count-attribute/north-edge-count-attribute.module";
import { PointUtilitiesModule } from "./point-utilities.module";

/**
 * Provides and exports every 1×1 point attribute evaluator — bare
 * points, straight and directional edges, and the grid-wide edge, ink, and
 * density tallies read from the same points — as one group
 * `AttributesModule` imports and re-exports.
 */
@Module({
  controllers: [],
  exports: [
    DensityAttributeModule,
    DoubleHorizontalEdgeCountAttributeModule,
    EastEdgeCountAttributeModule,
    NorthEdgeCountAttributeModule,
    PointUtilitiesModule,
  ],
  imports: [
    DensityAttributeModule,
    DoubleHorizontalEdgeCountAttributeModule,
    EastEdgeCountAttributeModule,
    NorthEdgeCountAttributeModule,
    PointUtilitiesModule,
  ],
  providers: [],
})
export class PointAttributesModule {}
