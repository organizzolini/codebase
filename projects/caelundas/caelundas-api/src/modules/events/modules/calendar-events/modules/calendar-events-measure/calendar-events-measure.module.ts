import { Module } from "@nestjs/common";

import { MeasuresModule } from "../../../../../metrics/modules/measures/measures.module";
import { GroupingPeriodsModule } from "../../../grouping/modules/grouping-periods/grouping-periods.module";
import { SortingModule } from "../../../sorting/sorting.module";

import { CalendarEventsMeasureService } from "./calendar-events-measure.service";

/**
 * Measurement and metric-sorting module for calendarEvents.
 */
@Module({
  controllers: [],
  exports: [CalendarEventsMeasureService],
  imports: [GroupingPeriodsModule, MeasuresModule, SortingModule],
  providers: [CalendarEventsMeasureService],
})
export class CalendarEventsMeasureModule {}
