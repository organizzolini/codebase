import { Module } from "@nestjs/common";

import { MeasuresModule } from "../../../../../metrics/modules/measures/measures.module";
import { MetricsRowsModule } from "../../../../../metrics/modules/metrics-rows/metrics-rows.module";
import { SortingModule } from "../../../sorting/sorting.module";

import { CalendarEventsMeasureService } from "./calendar-events-measure.service";

/**
 * Measurement and metric-sorting module for calendarEvents.
 */
@Module({
  controllers: [],
  exports: [CalendarEventsMeasureService],
  imports: [MeasuresModule, MetricsRowsModule, SortingModule],
  providers: [CalendarEventsMeasureService],
})
export class CalendarEventsMeasureModule {}
