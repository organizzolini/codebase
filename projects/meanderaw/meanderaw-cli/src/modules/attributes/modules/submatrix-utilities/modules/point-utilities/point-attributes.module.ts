import { Module } from "@nestjs/common";

import { DoubleHorizontalEdgeCountAttributeModule } from "./modules/double-horizontal-edge-count-attribute/double-horizontal-edge-count-attribute.module";
import { EastEdgeCountAttributeModule } from "./modules/east-edge-count-attribute/east-edge-count-attribute.module";
import { InkPointCountAttributeModule } from "./modules/ink-point-count-attribute/ink-point-count-attribute.module";
import { NorthEdgeCountAttributeModule } from "./modules/north-edge-count-attribute/north-edge-count-attribute.module";
import { PointUtilitiesModule } from "./point-utilities.module";

/**
 * Provides and exports every 1×1 point attribute evaluator — bare
 * points, straight and directional edges, and ink points — as one group
 * `AttributesModule` imports and re-exports.
 */
@Module({
  controllers: [],
  exports: [
    InkPointCountAttributeModule,
    DoubleHorizontalEdgeCountAttributeModule,
    EastEdgeCountAttributeModule,
    NorthEdgeCountAttributeModule,
    PointUtilitiesModule,
  ],
  imports: [
    InkPointCountAttributeModule,
    DoubleHorizontalEdgeCountAttributeModule,
    EastEdgeCountAttributeModule,
    NorthEdgeCountAttributeModule,
    PointUtilitiesModule,
  ],
  providers: [],
})
export class PointAttributesModule {}
