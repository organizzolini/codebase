import { Module } from "@nestjs/common";

import { BettiNumber0CountAttributeModule } from "../../../path-utilities/modules/betti-number-0-count-attribute/betti-number-0-count-attribute.module";
import { InflectionCountAttributeModule } from "../../../path-utilities/modules/inflection-count-attribute/inflection-count-attribute.module";
import { PointAttributesModule } from "../../../submatrix-utilities/modules/point-utilities/point-attributes.module";
import { RunUtilitiesModule } from "../../../submatrix-utilities/modules/run-utilities/run-utilities.module";
import { CompoundUtilitiesModule } from "../../compound-utilities.module";

import { IsSwirlAttributeService } from "./is-swirl-attribute.service";
import { IsWhirlAttributeService } from "./is-whirl-attribute.service";

/**
 * Provides and exports the whirl windings pattern attribute evaluators.
 */
@Module({
  controllers: [],
  exports: [IsSwirlAttributeService, IsWhirlAttributeService],
  imports: [
    CompoundUtilitiesModule,
    PointAttributesModule,
    RunUtilitiesModule,
    BettiNumber0CountAttributeModule,
    InflectionCountAttributeModule,
  ],
  providers: [IsSwirlAttributeService, IsWhirlAttributeService],
})
export class IsSwirlAttributeModule {}
