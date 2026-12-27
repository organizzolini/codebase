import { Module } from "@nestjs/common";

import { ProgressiveUtilitiesModule } from "../../../../../../../progressive-utilities/progressive-utilities.module";
import { PhaseCalculationModule } from "../phase-calculation/phase-calculation.module";

import { InnerPlanetPhaseService } from "./inner-planet-phase.service";

/**
 * Inner planet phase module: detects the phases and visibility of Venus and
 * Mercury.
 */
@Module({
  controllers: [],
  exports: [InnerPlanetPhaseService],
  imports: [PhaseCalculationModule, ProgressiveUtilitiesModule],
  providers: [InnerPlanetPhaseService],
})
export class InnerPlanetPhaseModule {}
