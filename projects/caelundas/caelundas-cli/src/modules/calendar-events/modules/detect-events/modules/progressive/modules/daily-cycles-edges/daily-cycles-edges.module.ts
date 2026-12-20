import { Module } from "@nestjs/common";

import { BoundarySearchModule } from "../../../../../../../boundary-search/boundary-search.module";
import { EphemerisModule } from "../../../../../../../ephemeris/ephemeris.module";
import { DailyCyclesModule } from "../../../../../../../perfective/modules/daily-cycles/daily-cycles.module";

import { DailyCyclesEdgesService } from "./daily-cycles-edges.service";

/**
 * NestJS module providing DailyCyclesEdgesService, the edge finder `ProgressiveService` collects. Exports {@link DailyCyclesEdgesService}.
 */
@Module({
  controllers: [],
  exports: [DailyCyclesEdgesService],
  imports: [BoundarySearchModule, DailyCyclesModule, EphemerisModule],
  providers: [DailyCyclesEdgesService],
})
export class DailyCyclesEdgesModule {}
