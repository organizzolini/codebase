import { Module } from "@nestjs/common";

import { SortingModule } from "../../../events/modules/sorting/sorting.module";
import { MeasuresModule } from "../../../metrics/modules/measures/measures.module";
import { MetricsRowsModule } from "../../../metrics/modules/metrics-rows/metrics-rows.module";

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
