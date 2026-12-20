import { Module } from "@nestjs/common";

import { EphemerisModule } from "../../../../../../../ephemeris/ephemeris.module";
import { MathModule } from "../../../../../../../ephemeris/modules/math/math.module";

import { PhaseCalculationService } from "./phase-calculation.service";

/**
 * Phase calculation module: provides shared phase calculation helpers for brightness, position checks, and ephemeris gathering.
 */
@Module({
  controllers: [],
  exports: [PhaseCalculationService],
  imports: [EphemerisModule, MathModule],
  providers: [PhaseCalculationService],
})
export class PhaseCalculationModule {}
