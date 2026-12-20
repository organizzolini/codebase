import { Module } from "@nestjs/common";

import { CaelundasDatabaseModule } from "@codebase/caelundas-db";
import { LoggerModule } from "@codebase/observability";

import { EphemerisModule } from "../../../ephemeris/ephemeris.module";
import { MathModule } from "../../../ephemeris/modules/math/math.module";
import { InputModule } from "../../../input/input.module";
import { PerfectiveModule } from "../../../perfective/perfective.module";
import { CalendarEventsModule } from "../../calendar-events.module";

import { DetectEventsCommand } from "./detect-events.command";
import { ProgressiveModule } from "./modules/progressive/progressive.module";

/**
 * Runs the detection pipeline: imports the modules it draws on, and provides
 * the {@link DetectEventsCommand} that drives them.
 */
@Module({
  controllers: [],
  exports: [DetectEventsCommand],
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
  providers: [DetectEventsCommand],
})
export class DetectEventsModule {}
