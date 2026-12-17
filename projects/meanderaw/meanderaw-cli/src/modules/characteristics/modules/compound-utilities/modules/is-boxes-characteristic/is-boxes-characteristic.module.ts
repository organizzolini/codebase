import { Module } from "@nestjs/common";

import { BettiNumber0CountCharacteristicModule } from "../../../path-utilities/modules/betti-number-0-count-characteristic/betti-number-0-count-characteristic.module";
import { EndUtilitiesModule } from "../../../path-utilities/modules/end-utilities/end-utilities.module";
import { InflectionCountCharacteristicModule } from "../../../path-utilities/modules/inflection-count-characteristic/inflection-count-characteristic.module";
import { RunUtilitiesModule } from "../../../submatrix-utilities/modules/run-utilities/run-utilities.module";
import { CompoundUtilitiesModule } from "../../compound-utilities.module";

import { IsBoxesCharacteristicService } from "./is-boxes-characteristic.service";
import { IsClaspsCharacteristicService } from "./is-clasps-characteristic.service";

/**
 * Provides and exports the clasp windings pattern characteristic evaluators.
 */
@Module({
  controllers: [],
  exports: [IsBoxesCharacteristicService, IsClaspsCharacteristicService],
  imports: [
    CompoundUtilitiesModule,
    EndUtilitiesModule,
    RunUtilitiesModule,
    BettiNumber0CountCharacteristicModule,
    InflectionCountCharacteristicModule,
  ],
  providers: [IsBoxesCharacteristicService, IsClaspsCharacteristicService],
})
export class IsBoxesCharacteristicModule {}
