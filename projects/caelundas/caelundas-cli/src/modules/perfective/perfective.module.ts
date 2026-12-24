import { Module } from "@nestjs/common";

import { EphemerisModule } from "../ephemeris/ephemeris.module";

import { AspectsModule } from "./modules/aspects/aspects.module";
import { DeclinationAspectsModule } from "./modules/aspects/modules/declination-aspects/declination-aspects.module";
import { DailyCyclesModule } from "./modules/daily-cycles/daily-cycles.module";
import { DatetimeModule } from "./modules/datetime/datetime.module";
import { EclipsesModule } from "./modules/eclipses/eclipses.module";
import { OrbitalEventsModule } from "./modules/orbital-events/orbital-events.module";
import { TwilightsModule } from "./modules/twilights/twilights.module";
import { PerfectiveService } from "./perfective.service";

/**
 * NestJS module orchestrating per-minute astronomical event detection.
 * Imports all event sub-modules and exposes {@link PerfectiveService} which iterates
 * minute-by-minute over a date range to detect all perfective (instantaneous) events.
 */
@Module({
  controllers: [],
  exports: [PerfectiveService],
  imports: [
    DatetimeModule,
    EphemerisModule,
    AspectsModule,
    DeclinationAspectsModule,
    EclipsesModule,
    DailyCyclesModule,
    OrbitalEventsModule,
    TwilightsModule,
  ],
  providers: [PerfectiveService],
})
export class PerfectiveModule {}
