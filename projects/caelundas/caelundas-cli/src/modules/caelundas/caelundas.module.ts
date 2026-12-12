import { Module } from "@nestjs/common";

import { CaelundasDatabaseModule } from "@codebase/caelundas-db";
import { LoggerModule } from "@codebase/observability";

import { CalendarEventsModule } from "../calendar-events/calendar-events.module";
import { EphemerisModule } from "../ephemeris/ephemeris.module";
import { MathModule } from "../ephemeris/modules/math/math.module";

import { CaelundasCommand } from "./caelundas.command";
import { InputModule } from "./modules/input/input.module";
import { PerfectiveModule } from "./modules/perfective/perfective.module";
import { ProgressiveModule } from "./modules/progressive/progressive.module";

/**
 * Root NestJS application module.
 *
 * Imports all domain modules and the global config module so that every
 * service can read environment variables via {@link ConfigService}.
 */
@Module({
  controllers: [],
  exports: [CaelundasCommand],
  imports: [
    LoggerModule,
    InputModule,
    MathModule,
    EphemerisModule,
    CaelundasDatabaseModule,
    CalendarEventsModule,
    PerfectiveModule,
    ProgressiveModule,
  ],
  providers: [CaelundasCommand],
})
export class CaelundasModule {}
