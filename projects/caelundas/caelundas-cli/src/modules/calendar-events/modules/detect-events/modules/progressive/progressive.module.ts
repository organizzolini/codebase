import { Module } from "@nestjs/common";

import { BoundarySearchModule } from "../../../../../boundary-search/boundary-search.module";
import { AspectsModule } from "../../../../../perfective/modules/aspects/aspects.module";
import { DeclinationAspectsModule } from "../../../../../perfective/modules/aspects/modules/declination-aspects/declination-aspects.module";
import { DailyCyclesModule } from "../../../../../perfective/modules/daily-cycles/daily-cycles.module";
import { EclipsesModule } from "../../../../../perfective/modules/eclipses/eclipses.module";
import { AnnualSolarCycleModule } from "../../../../../perfective/modules/orbital-events/modules/annual-solar-cycle/annual-solar-cycle.module";
import { IngressesModule } from "../../../../../perfective/modules/orbital-events/modules/ingresses/ingresses.module";
import { MonthlyLunarCycleModule } from "../../../../../perfective/modules/orbital-events/modules/monthly-lunar-cycle/monthly-lunar-cycle.module";
import { PhasesModule } from "../../../../../perfective/modules/orbital-events/modules/phases/phases.module";
import { RetrogradesModule } from "../../../../../perfective/modules/orbital-events/modules/retrogrades/retrogrades.module";
import { TwilightsModule } from "../../../../../perfective/modules/twilights/twilights.module";

import { AnnualSolarCycleEdgesModule } from "./modules/annual-solar-cycle-edges/annual-solar-cycle-edges.module";
import { AnnualSolarCycleEdgesService } from "./modules/annual-solar-cycle-edges/annual-solar-cycle-edges.service";
import { DailyCyclesEdgesModule } from "./modules/daily-cycles-edges/daily-cycles-edges.module";
import { DailyCyclesEdgesService } from "./modules/daily-cycles-edges/daily-cycles-edges.service";
import { DeclinationAspectsEdgesModule } from "./modules/declination-aspects-edges/declination-aspects-edges.module";
import { DeclinationAspectsEdgesService } from "./modules/declination-aspects-edges/declination-aspects-edges.service";
import { EclipsesEdgesModule } from "./modules/eclipses-edges/eclipses-edges.module";
import { EclipsesEdgesService } from "./modules/eclipses-edges/eclipses-edges.service";
import { MonthlyLunarCycleEdgesModule } from "./modules/monthly-lunar-cycle-edges/monthly-lunar-cycle-edges.module";
import { MonthlyLunarCycleEdgesService } from "./modules/monthly-lunar-cycle-edges/monthly-lunar-cycle-edges.service";
import { PhasesEdgesModule } from "./modules/phases-edges/phases-edges.module";
import { PhasesEdgesService } from "./modules/phases-edges/phases-edges.service";
import { TwilightsEdgesModule } from "./modules/twilights-edges/twilights-edges.module";
import { TwilightsEdgesService } from "./modules/twilights-edges/twilights-edges.service";
import { EDGE_EVENTS_FINDERS_TOKEN } from "./progressive.constants";
import { ProgressiveService } from "./progressive.service";

import type { EdgeEventsFinder } from "../../../../../boundary-search/boundary-search.types";

/**
 * NestJS module orchestrating progressive (span) event detection.
 * Imports all event sub-modules and exposes {@link ProgressiveService} which converts
 * instantaneous events into time-spanning progressive events.
 */
@Module({
  controllers: [],
  exports: [ProgressiveService],
  imports: [
    AnnualSolarCycleEdgesModule,
    DailyCyclesEdgesModule,
    DeclinationAspectsEdgesModule,
    EclipsesEdgesModule,
    MonthlyLunarCycleEdgesModule,
    PhasesEdgesModule,
    TwilightsEdgesModule,
    AnnualSolarCycleModule,
    AspectsModule,
    BoundarySearchModule,
    DailyCyclesModule,
    DeclinationAspectsModule,
    EclipsesModule,
    IngressesModule,
    MonthlyLunarCycleModule,
    PhasesModule,
    RetrogradesModule,
    TwilightsModule,
  ],
  providers: [
    {
      inject: [
        AnnualSolarCycleEdgesService,
        DailyCyclesEdgesService,
        DeclinationAspectsEdgesService,
        EclipsesEdgesService,
        MonthlyLunarCycleEdgesService,
        PhasesEdgesService,
        TwilightsEdgesService,
      ],
      provide: EDGE_EVENTS_FINDERS_TOKEN,
      useFactory: (...finders: EdgeEventsFinder[]): EdgeEventsFinder[] =>
        finders,
    },
    ProgressiveService,
  ],
})
export class ProgressiveModule {}
