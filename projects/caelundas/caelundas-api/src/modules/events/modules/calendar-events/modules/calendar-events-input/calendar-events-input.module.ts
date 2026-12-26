import { Module } from "@nestjs/common";

import { FilteringModule } from "../../../../../filtering/filtering.module";
import { MeasuresModule } from "../../../../../metrics/modules/measures/measures.module";
import { GroupingModule } from "../../../grouping/grouping.module";
import { PaginationModule } from "../../../pagination/pagination.module";
import { SelectionModule } from "../../../selection/selection.module";
import { SortingModule } from "../../../sorting/sorting.module";

import { CalendarEventsInputService } from "./calendar-events-input.service";

/**
 * Input validation and translation module for calendarEvents.
 */
@Module({
  controllers: [],
  exports: [CalendarEventsInputService],
  imports: [
    FilteringModule,
    GroupingModule,
    MeasuresModule,
    PaginationModule,
    SelectionModule,
    SortingModule,
  ],
  providers: [CalendarEventsInputService],
})
export class CalendarEventsInputModule {}
