import { Module } from "@nestjs/common";

import { MeasuresModule } from "../../../../../metrics/modules/measures/measures.module";
import { MeasureSqlModule } from "../../../../../metrics/modules/measures/modules/measure-sql/measure-sql.module";
import { EventsModule } from "../../../../events.module";
import { GroupingPeriodsModule } from "../../../grouping/modules/grouping-periods/grouping-periods.module";
import { SortingModule } from "../../../sorting/sorting.module";

import { CalendarEventsMeasureService } from "./calendar-events-measure.service";
import { ZonedDaysModule } from "./modules/zoned-days/zoned-days.module";

/**
 * Measurement and metric-sorting module for calendarEvents.
 */
@Module({
  controllers: [],
  exports: [CalendarEventsMeasureService],
  imports: [
    EventsModule,
    GroupingPeriodsModule,
    MeasureSqlModule,
    MeasuresModule,
    SortingModule,
    ZonedDaysModule,
  ],
  providers: [CalendarEventsMeasureService],
})
export class CalendarEventsMeasureModule {}
