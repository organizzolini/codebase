import { Module } from "@nestjs/common";

import { BettiNumber0CountAttributeModule } from "../../../path-utilities/modules/betti-number-0-count-attribute/betti-number-0-count-attribute.module";
import { PointAttributesModule } from "../../../submatrix-utilities/modules/point-utilities/point-attributes.module";
import { RunUtilitiesModule } from "../../../submatrix-utilities/modules/run-utilities/run-utilities.module";

import { IsBarsAttributeService } from "./is-bars-attribute.service";
import { IsDotsAttributeService } from "./is-dots-attribute.service";
import { IsLinesAttributeService } from "./is-lines-attribute.service";

/**
 * Provides and exports the straight strands pattern attribute evaluators. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [
    IsBarsAttributeService,
    IsDotsAttributeService,
    IsLinesAttributeService,
  ],
  imports: [
    PointAttributesModule,
    RunUtilitiesModule,
    BettiNumber0CountAttributeModule,
  ],
  providers: [
    IsBarsAttributeService,
    IsDotsAttributeService,
    IsLinesAttributeService,
  ],
})
export class IsBarsAttributeModule {}
