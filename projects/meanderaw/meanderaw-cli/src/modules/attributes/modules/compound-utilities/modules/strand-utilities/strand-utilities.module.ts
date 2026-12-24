import { Module } from "@nestjs/common";

import { BettiNumber0CountAttributeModule } from "../../../path-utilities/modules/betti-number-0-count-attribute/betti-number-0-count-attribute.module";
import { EndUtilitiesModule } from "../../../path-utilities/modules/end-utilities/end-utilities.module";
import { InflectionCountAttributeModule } from "../../../path-utilities/modules/inflection-count-attribute/inflection-count-attribute.module";
import { TileCrossingComponentDeltaCountAttributeModule } from "../../../path-utilities/modules/tile-crossing-component-delta-count-attribute/tile-crossing-component-delta-count-attribute.module";
import { PointAttributesModule } from "../../../submatrix-utilities/modules/point-utilities/point-attributes.module";
import { RunUtilitiesModule } from "../../../submatrix-utilities/modules/run-utilities/run-utilities.module";
import { CompoundUtilitiesModule } from "../../compound-utilities.module";

import { IsChainAttributeService } from "./is-chain-attribute.service";
import { IsDoubleChainAttributeService } from "./is-double-chain-attribute.service";
import { StrandUtilitiesService } from "./strand-utilities.service";

/**
 * Provides and exports the chain windings pattern attribute evaluators. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [
    IsChainAttributeService,
    IsDoubleChainAttributeService,
    StrandUtilitiesService,
  ],
  imports: [
    CompoundUtilitiesModule,
    EndUtilitiesModule,
    PointAttributesModule,
    RunUtilitiesModule,
    TileCrossingComponentDeltaCountAttributeModule,
    BettiNumber0CountAttributeModule,
    InflectionCountAttributeModule,
  ],
  providers: [
    IsChainAttributeService,
    IsDoubleChainAttributeService,
    StrandUtilitiesService,
  ],
})
export class StrandUtilitiesModule {}
