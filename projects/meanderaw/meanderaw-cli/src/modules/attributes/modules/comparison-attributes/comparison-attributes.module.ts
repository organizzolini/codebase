import { Module } from "@nestjs/common";

import { BettiNumber0CountAttributeModule } from "../path-utilities/modules/betti-number-0-count-attribute/betti-number-0-count-attribute.module";
import { InflectionCountAttributeModule } from "../path-utilities/modules/inflection-count-attribute/inflection-count-attribute.module";
import { ReversesAtItsTightestTurnAttributeModule } from "../path-utilities/modules/reverses-at-its-tightest-turn-attribute/reverses-at-its-tightest-turn-attribute.module";
import { TileCrossingComponentDeltaCountAttributeModule } from "../path-utilities/modules/tile-crossing-component-delta-count-attribute/tile-crossing-component-delta-count-attribute.module";
import { ForkCountAttributeModule } from "../submatrix-utilities/modules/fork-count-attribute/fork-count-attribute.module";
import { PointAttributesModule } from "../submatrix-utilities/modules/point-utilities/point-attributes.module";
import { RunUtilitiesModule } from "../submatrix-utilities/modules/run-utilities/run-utilities.module";

import { ComparisonAttributesService } from "./comparison-attributes.service";

/**
 * Provides and exports the evaluators comparing a meander's measured attributes, importing the groups that measure them.
 */
@Module({
  controllers: [],
  exports: [ComparisonAttributesService],
  imports: [
    BettiNumber0CountAttributeModule,
    InflectionCountAttributeModule,
    ReversesAtItsTightestTurnAttributeModule,
    TileCrossingComponentDeltaCountAttributeModule,
    ForkCountAttributeModule,
    PointAttributesModule,
    RunUtilitiesModule,
  ],
  providers: [ComparisonAttributesService],
})
export class ComparisonAttributesModule {}
