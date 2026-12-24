import { Module } from "@nestjs/common";

import { BettiNumber0CountAttributeModule } from "../../../path-utilities/modules/betti-number-0-count-attribute/betti-number-0-count-attribute.module";
import { TileCrossingComponentDeltaCountAttributeModule } from "../../../path-utilities/modules/tile-crossing-component-delta-count-attribute/tile-crossing-component-delta-count-attribute.module";
import { CornerCountAttributeModule } from "../../../submatrix-utilities/modules/corner-count-attribute/corner-count-attribute.module";
import { CrossCountAttributeModule } from "../../../submatrix-utilities/modules/cross-count-attribute/cross-count-attribute.module";
import { ForkCountAttributeModule } from "../../../submatrix-utilities/modules/fork-count-attribute/fork-count-attribute.module";
import { PointAttributesModule } from "../../../submatrix-utilities/modules/point-utilities/point-attributes.module";
import { RunUtilitiesModule } from "../../../submatrix-utilities/modules/run-utilities/run-utilities.module";

import { IsCrossAttributeService } from "./is-cross-attribute.service";
import { IsMeshAttributeService } from "./is-mesh-attribute.service";

/**
 * Provides and exports the crossing junctions pattern attribute evaluators. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [IsCrossAttributeService, IsMeshAttributeService],
  imports: [
    CornerCountAttributeModule,
    CrossCountAttributeModule,
    ForkCountAttributeModule,
    PointAttributesModule,
    RunUtilitiesModule,
    TileCrossingComponentDeltaCountAttributeModule,
    BettiNumber0CountAttributeModule,
  ],
  providers: [IsCrossAttributeService, IsMeshAttributeService],
})
export class IsCrossAttributeModule {}
