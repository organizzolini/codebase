import { Module } from "@nestjs/common";

import { SortingModule } from "../../../events/modules/sorting/sorting.module";
import { MeasuresModule } from "../../../metrics/modules/measures/measures.module";

import { CalendarEventsMeasureService } from "./calendar-events-measure.service";
import { ZonedDaysModule } from "./modules/zoned-days/zoned-days.module";

/**
 * Measurement and metric-sorting module for calendarEvents.
 */
@Module({
  controllers: [],
  exports: [CalendarEventsMeasureService],
  imports: [MeasuresModule, SortingModule, ZonedDaysModule],
  providers: [CalendarEventsMeasureService],
})
export class CalendarEventsMeasureModule {}
