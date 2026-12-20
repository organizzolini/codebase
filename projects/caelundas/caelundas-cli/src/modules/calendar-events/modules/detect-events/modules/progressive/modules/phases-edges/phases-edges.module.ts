import { Module } from "@nestjs/common";

import { BoundarySearchModule } from "../../../../../../../boundary-search/boundary-search.module";
import { EphemerisModule } from "../../../../../../../ephemeris/ephemeris.module";
import { MathModule } from "../../../../../../../ephemeris/modules/math/math.module";
import { PhasesModule } from "../../../../../../../perfective/modules/orbital-events/modules/phases/phases.module";

import { PhasesEdgesService } from "./phases-edges.service";

/**
 * NestJS module providing PhasesEdgesService, the edge finder `ProgressiveService` collects. Exports {@link PhasesEdgesService}.
 */
@Module({
  controllers: [],
  exports: [PhasesEdgesService],
  imports: [BoundarySearchModule, EphemerisModule, MathModule, PhasesModule],
  providers: [PhasesEdgesService],
})
export class PhasesEdgesModule {}
