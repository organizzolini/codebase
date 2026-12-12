import { Module } from "@nestjs/common";

import { EphemerisModule } from "../../../../../ephemeris/ephemeris.module";
import { MathModule } from "../../../../../ephemeris/modules/math/math.module";
import { BoundarySearchModule } from "../../../boundary-search/boundary-search.module";
import { CalendarModule } from "../../../calendar/calendar.module";

import { DailyCyclesBuilderService } from "./daily-cycles-builder.service";
import { DailyCyclesService } from "./daily-cycles.service";

/**
 * NestJS module for daily solar and lunar cycle event detection.
 * Exports {@link DailyCyclesService} which identifies sunrise, solar noon, sunset,
 * solar midnight, moonrise, lunar noon, moonset, and lunar midnight events.
 */
@Module({
  controllers: [],
  exports: [DailyCyclesBuilderService, DailyCyclesService],
  imports: [BoundarySearchModule, CalendarModule, EphemerisModule, MathModule],
  providers: [DailyCyclesBuilderService, DailyCyclesService],
})
export class DailyCyclesModule {}
