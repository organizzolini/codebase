import { Module } from "@nestjs/common";

import { BoundarySearchModule } from "../../../../../boundary-search/boundary-search.module";
import { EphemerisModule } from "../../../../../ephemeris/ephemeris.module";
import { EphemerisConstantsModule } from "../../../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.module";
import { CalendarModule } from "../../../calendar/calendar.module";

import { LunarApsidesModule } from "./modules/lunar-apsides/lunar-apsides.module";
import { MonthlyLunarCycleService } from "./monthly-lunar-cycle.service";

/**
 * NestJS module for monthly lunar cycle event detection.
 * Exports {@link MonthlyLunarCycleService} which identifies the eight lunar phases
 * and, through {@link LunarApsidesService}, lunar apogee and perigee.
 */
@Module({
  controllers: [],
  exports: [MonthlyLunarCycleService],
  imports: [
    EphemerisConstantsModule,
    LunarApsidesModule,
    BoundarySearchModule,
    CalendarModule,
    EphemerisModule,
  ],
  providers: [MonthlyLunarCycleService],
})
export class MonthlyLunarCycleModule {}
