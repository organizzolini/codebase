import { Module } from "@nestjs/common";

import { QueryPathsModule } from "@codebase/interface";

import { AttributesModule } from "../../../../../attributes/attributes.module";
import { FilteringModule } from "../../../../../filtering/filtering.module";
import { MeasuresModule } from "../../../../../metrics/modules/measures/measures.module";
import { GroupingModule } from "../../../grouping/grouping.module";
import { PaginationModule } from "../../../pagination/pagination.module";
import { SelectionModule } from "../../../selection/selection.module";
import { SortingModule } from "../../../sorting/sorting.module";

import { CalendarEventsInputService } from "./calendar-events-input.service";
import { CalendarEventsRootsModule } from "./modules/calendar-events-roots/calendar-events-roots.module";

/**
 * Input validation and translation module for calendarEvents.
 */
@Module({
  controllers: [],
  exports: [CalendarEventsInputService],
  imports: [
    AttributesModule,
    CalendarEventsRootsModule,
    FilteringModule,
    GroupingModule,
    MeasuresModule,
    PaginationModule,
    QueryPathsModule,
    SelectionModule,
    SortingModule,
  ],
  providers: [CalendarEventsInputService],
})
export class CalendarEventsInputModule {}
