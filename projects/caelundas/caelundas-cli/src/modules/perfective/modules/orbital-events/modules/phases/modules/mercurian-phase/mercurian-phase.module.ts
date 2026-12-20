import { Module } from "@nestjs/common";

import { ProgressiveUtilitiesModule } from "../../../../../../../progressive-utilities/progressive-utilities.module";
import { PhaseCalculationModule } from "../phase-calculation/phase-calculation.module";

import { MercurianPhaseService } from "./mercurian-phase.service";

/**
 * Mercurian phase module: detects Mercurian phase transitions and visibility events.
 */
@Module({
  controllers: [],
  exports: [MercurianPhaseService],
  imports: [PhaseCalculationModule, ProgressiveUtilitiesModule],
  providers: [MercurianPhaseService],
})
export class MercurianPhaseModule {}
