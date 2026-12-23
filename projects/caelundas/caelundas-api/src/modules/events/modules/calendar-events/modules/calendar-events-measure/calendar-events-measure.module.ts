import { Module } from "@nestjs/common";

import { MeasuresModule } from "../../../../../metrics/modules/measures/measures.module";
import { GroupingPeriodsModule } from "../../../grouping/modules/grouping-periods/grouping-periods.module";

import { CalendarEventsMeasureService } from "./calendar-events-measure.service";

/**
 * Measurement module for calendarEvents.
 */
@Module({
  controllers: [],
  exports: [CalendarEventsMeasureService],
  imports: [GroupingPeriodsModule, MeasuresModule],
  providers: [CalendarEventsMeasureService],
})
export class CalendarEventsMeasureModule {}
