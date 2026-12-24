import { Module } from "@nestjs/common";

import { BettiNumber0CountAttributeModule } from "../../../../../path-utilities/modules/betti-number-0-count-attribute/betti-number-0-count-attribute.module";
import { InflectionCountAttributeModule } from "../../../../../path-utilities/modules/inflection-count-attribute/inflection-count-attribute.module";
import { CrossCountAttributeModule } from "../../../../../submatrix-utilities/modules/cross-count-attribute/cross-count-attribute.module";
import { ForkCountAttributeModule } from "../../../../../submatrix-utilities/modules/fork-count-attribute/fork-count-attribute.module";
import { PointAttributesModule } from "../../../../../submatrix-utilities/modules/point-utilities/point-attributes.module";
import { RunUtilitiesModule } from "../../../../../submatrix-utilities/modules/run-utilities/run-utilities.module";

import { IsArcadeAttributeService } from "./is-arcade-attribute.service";
import { IsCombAttributeService } from "./is-comb-attribute.service";

/**
 * Provides and exports the comb junctions pattern attribute evaluators.
 */
@Module({
  controllers: [],
  exports: [IsArcadeAttributeService, IsCombAttributeService],
  imports: [
    CrossCountAttributeModule,
    ForkCountAttributeModule,
    PointAttributesModule,
    RunUtilitiesModule,
    BettiNumber0CountAttributeModule,
    InflectionCountAttributeModule,
  ],
  providers: [IsArcadeAttributeService, IsCombAttributeService],
})
export class IsArcadeAttributeModule {}
