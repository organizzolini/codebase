import { Module } from "@nestjs/common";

import { BettiNumber0CountAttributeModule } from "../../../path-utilities/modules/betti-number-0-count-attribute/betti-number-0-count-attribute.module";
import { EndUtilitiesModule } from "../../../path-utilities/modules/end-utilities/end-utilities.module";
import { InflectionCountAttributeModule } from "../../../path-utilities/modules/inflection-count-attribute/inflection-count-attribute.module";
import { RunUtilitiesModule } from "../../../submatrix-utilities/modules/run-utilities/run-utilities.module";
import { CompoundUtilitiesModule } from "../../compound-utilities.module";

import { IsBoxesAttributeService } from "./is-boxes-attribute.service";
import { IsClaspsAttributeService } from "./is-clasps-attribute.service";

/**
 * Provides and exports the clasp windings pattern attribute evaluators.
 */
@Module({
  controllers: [],
  exports: [IsBoxesAttributeService, IsClaspsAttributeService],
  imports: [
    CompoundUtilitiesModule,
    EndUtilitiesModule,
    RunUtilitiesModule,
    BettiNumber0CountAttributeModule,
    InflectionCountAttributeModule,
  ],
  providers: [IsBoxesAttributeService, IsClaspsAttributeService],
})
export class IsBoxesAttributeModule {}
