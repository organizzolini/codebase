import { Module } from "@nestjs/common";

import { ProgressiveUtilitiesModule } from "../../../../../../../progressive-utilities/progressive-utilities.module";
import { PhaseCalculationModule } from "../phase-calculation/phase-calculation.module";

import { VenusianPhaseService } from "./venusian-phase.service";

/**
 * Venusian phase module: detects Venusian phase transitions and visibility events.
 */
@Module({
  controllers: [],
  exports: [VenusianPhaseService],
  imports: [PhaseCalculationModule, ProgressiveUtilitiesModule],
  providers: [VenusianPhaseService],
})
export class VenusianPhaseModule {}
