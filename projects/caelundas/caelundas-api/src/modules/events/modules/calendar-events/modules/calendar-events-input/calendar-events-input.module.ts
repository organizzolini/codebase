import { Module } from "@nestjs/common";

import { FilteringModule } from "../../../../../filtering/filtering.module";
import { EventFilterCalendarFieldsModule } from "../../../../../filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.module";
import { EventFilterValuesModule } from "../../../../../filtering/modules/event-filter-values/event-filter-values.module";
import { MeasuresModule } from "../../../../../metrics/modules/measures/measures.module";
import { GroupingModule } from "../../../grouping/grouping.module";
import { GroupingPeriodsModule } from "../../../grouping/modules/grouping-periods/grouping-periods.module";
import { PaginationModule } from "../../../pagination/pagination.module";
import { SelectionModule } from "../../../selection/selection.module";
import { SortingModule } from "../../../sorting/sorting.module";

import { CalendarEventsInputService } from "./calendar-events-input.service";
import { CalendarEventsFilterModule } from "./modules/calendar-events-filter/calendar-events-filter.module";

/**
 * Input validation and translation module for calendarEvents.
 */
@Module({
  controllers: [],
  exports: [CalendarEventsInputService],
  imports: [
    CalendarEventsFilterModule,
    EventFilterCalendarFieldsModule,
    EventFilterValuesModule,
    FilteringModule,
    GroupingModule,
    GroupingPeriodsModule,
    MeasuresModule,
    PaginationModule,
    SelectionModule,
    SortingModule,
  ],
  providers: [CalendarEventsInputService],
})
export class CalendarEventsInputModule {}
