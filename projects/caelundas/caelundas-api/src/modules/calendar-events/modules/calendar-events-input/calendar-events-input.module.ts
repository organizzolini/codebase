import { Module } from "@nestjs/common";

import { FilteringReadModule } from "../../../events/modules/filtering-read/filtering-read.module";
import { PaginationModule } from "../../../events/modules/pagination/pagination.module";
import { SelectionModule } from "../../../events/modules/selection/selection.module";
import { SortingModule } from "../../../events/modules/sorting/sorting.module";
import { FilteringModule } from "../../../filtering/filtering.module";
import { EventFilterCalendarFieldsModule } from "../../../filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.module";
import { GroupingModule } from "../../../grouping/grouping.module";
import { GroupingPeriodsModule } from "../../../grouping/modules/grouping-periods/grouping-periods.module";
import { MeasuresModule } from "../../../metrics/modules/measures/measures.module";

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
    FilteringModule,
    FilteringReadModule,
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
