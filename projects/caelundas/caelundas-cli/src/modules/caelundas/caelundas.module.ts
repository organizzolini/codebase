import { Module } from "@nestjs/common";

import { CaelundasDatabaseModule } from "@codebase/caelundas-db";
import { LoggerModule } from "@codebase/observability";

import { CalendarEventsModule } from "../calendar-events/calendar-events.module";
import { EphemerisModule } from "../ephemeris/ephemeris.module";
import { MathModule } from "../ephemeris/modules/math/math.module";

import { CaelundasCommand } from "./caelundas.command";
import { AspectsModule } from "./modules/aspects/aspects.module";
import { MajorAspectsModule } from "./modules/aspects/modules/major-aspects/major-aspects.module";
import { MinorAspectsModule } from "./modules/aspects/modules/minor-aspects/minor-aspects.module";
import { QuadrupleAspectsModule } from "./modules/aspects/modules/quadruple-aspects/quadruple-aspects.module";
import { QuintupleAspectsModule } from "./modules/aspects/modules/quintuple-aspects/quintuple-aspects.module";
import { SextupleAspectsModule } from "./modules/aspects/modules/sextuple-aspects/sextuple-aspects.module";
import { SpecialtyAspectsModule } from "./modules/aspects/modules/specialty-aspects/specialty-aspects.module";
import { StelliumModule } from "./modules/aspects/modules/stellium/stellium.module";
import { TripleAspectsModule } from "./modules/aspects/modules/triple-aspects/triple-aspects.module";
import { InputModule } from "./modules/input/input.module";
import { AnnualSolarCycleModule } from "./modules/perfective/modules/annual-solar-cycle/annual-solar-cycle.module";
import { DailyCyclesModule } from "./modules/perfective/modules/daily-cycles/daily-cycles.module";
import { EclipsesModule } from "./modules/perfective/modules/eclipses/eclipses.module";
import { IngressesModule } from "./modules/perfective/modules/ingresses/ingresses.module";
import { MonthlyLunarCycleModule } from "./modules/perfective/modules/monthly-lunar-cycle/monthly-lunar-cycle.module";
import { PhasesModule } from "./modules/perfective/modules/phases/phases.module";
import { RetrogradesModule } from "./modules/perfective/modules/retrogrades/retrogrades.module";
import { TwilightsModule } from "./modules/perfective/modules/twilights/twilights.module";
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
    AspectsModule,
    MajorAspectsModule,
    MinorAspectsModule,
    TripleAspectsModule,
    QuadrupleAspectsModule,
    QuintupleAspectsModule,
    SextupleAspectsModule,
    SpecialtyAspectsModule,
    StelliumModule,
    EclipsesModule,
    RetrogradesModule,
    IngressesModule,
    DailyCyclesModule,
    MonthlyLunarCycleModule,
    AnnualSolarCycleModule,
    TwilightsModule,
    PhasesModule,
    PerfectiveModule,
    ProgressiveModule,
  ],
  providers: [CaelundasCommand],
})
export class CaelundasModule {}
