import { Module } from "@nestjs/common";

import { QueryPathsModule } from "@codebase/interface";

import { AttributesModule } from "../../../../../attributes/attributes.module";
import { MeasuresModule } from "../../../../../metrics/modules/measures/measures.module";
import { EventsModule } from "../../../../events.module";
import { EventsQueryModule } from "../../../events-query/events-query.module";
import { GroupingModule } from "../../../grouping/grouping.module";
import { PaginationModule } from "../../../pagination/pagination.module";
import { SelectionModule } from "../../../selection/selection.module";
import { SortingModule } from "../../../sorting/sorting.module";
import { CalendarEventsInputModule } from "../calendar-events-input/calendar-events-input.module";

import { CalendarEventsReadService } from "./calendar-events-read.service";

/**
 * Calendar events read module: composes filtering, grouping, sorting,
 * selection, pagination and their statements for `CalendarEventsResolver`.
 */
@Module({
  controllers: [],
  exports: [CalendarEventsReadService],
  imports: [
    CalendarEventsInputModule,
    EventsModule,
    EventsQueryModule,
    GroupingModule,
    MeasuresModule,
    PaginationModule,
    QueryPathsModule,
    SelectionModule,
    SortingModule,
    AttributesModule,
  ],
  providers: [CalendarEventsReadService],
})
export class CalendarEventsReadModule {}
