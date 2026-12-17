import { Module } from "@nestjs/common";

import { PhaseCalculationModule } from "../phase-calculation/phase-calculation.module";

import { MartianPhaseService } from "./martian-phase.service";

/**
 * Martian phase module: detects Martian phase transitions and visibility events.
 */
@Module({
  controllers: [],
  exports: [MartianPhaseService],
  imports: [PhaseCalculationModule],
  providers: [MartianPhaseService],
})
export class MartianPhaseModule {}
