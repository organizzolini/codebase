import { Module } from "@nestjs/common";

import { AnnualSolarCycleModule } from "./modules/annual-solar-cycle/annual-solar-cycle.module";
import { IngressesModule } from "./modules/ingresses/ingresses.module";
import { MonthlyLunarCycleModule } from "./modules/monthly-lunar-cycle/monthly-lunar-cycle.module";
import { PhasesModule } from "./modules/phases/phases.module";
import { RetrogradesModule } from "./modules/retrogrades/retrogrades.module";
import { OrbitalEventsService } from "./orbital-events.service";

/**
 * Orchestrates minute-by-minute orbital event detection across retrogrades,
 * ingresses, lunar cycle, annual solar cycle, and planetary phases.
 */
@Module({
  controllers: [],
  exports: [OrbitalEventsService],
  imports: [
    RetrogradesModule,
    IngressesModule,
    MonthlyLunarCycleModule,
    AnnualSolarCycleModule,
    PhasesModule,
  ],
  providers: [OrbitalEventsService],
})
export class OrbitalEventsModule {}
