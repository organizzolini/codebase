import { Module } from "@nestjs/common";

import { BoundarySearchModule } from "../../../../../boundary-search/boundary-search.module";
import { EphemerisModule } from "../../../../../ephemeris/ephemeris.module";
import { MathModule } from "../../../../../ephemeris/modules/math/math.module";
import { ProgressiveUtilitiesModule } from "../../../../../progressive-utilities/progressive-utilities.module";

import { ElongationSpansModule } from "./modules/elongation-spans/elongation-spans.module";
import { MartianPhaseModule } from "./modules/martian-phase/martian-phase.module";
import { MercurianPhaseModule } from "./modules/mercurian-phase/mercurian-phase.module";
import { VenusianPhaseModule } from "./modules/venusian-phase/venusian-phase.module";
import { PhasesService } from "./phases.service";

/**
 * NestJS module for inner-planet phase event detection.
 * Exports {@link PhasesService} which identifies Venus, Mercury, and Mars phase events
 * such as maximum elongation, maximum brightness, and morning/evening visibility transitions.
 */
@Module({
  controllers: [],
  exports: [PhasesService],
  imports: [
    BoundarySearchModule,
    EphemerisModule,
    MathModule,
    ProgressiveUtilitiesModule,
    ElongationSpansModule,
    MartianPhaseModule,
    MercurianPhaseModule,
    VenusianPhaseModule,
  ],
  providers: [PhasesService],
})
export class PhasesModule {}
