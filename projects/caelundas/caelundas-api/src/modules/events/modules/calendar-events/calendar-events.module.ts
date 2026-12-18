import { Module } from "@nestjs/common";

import { GroupingModule } from "../../../grouping/grouping.module";
import { MeasuresModule } from "../../../metrics/modules/measures/measures.module";
import { TagsModule } from "../../../tags/tags.module";
import { TagsResolver } from "../../../tags/tags.resolver";
import { EventsModule } from "../../events.module";
import { PaginationModule } from "../pagination/pagination.module";
import { SelectionModule } from "../selection/selection.module";
import { SortingModule } from "../sorting/sorting.module";

import { CalendarEventsResolver } from "./calendar-events.resolver";
import { CalendarEventsService } from "./calendar-events.service";
import { CalendarEventsInputModule } from "./modules/calendar-events-input/calendar-events-input.module";
import { CalendarEventsMeasureModule } from "./modules/calendar-events-measure/calendar-events-measure.module";

/**
 * Calendar events module: serves the calendarEvents and tags GraphQL queries.
 */
@Module({
  controllers: [],
  exports: [CalendarEventsInputModule, CalendarEventsService],
  imports: [
    CalendarEventsInputModule,
    CalendarEventsMeasureModule,
    EventsModule,
    GroupingModule,
    MeasuresModule,
    PaginationModule,
    SelectionModule,
    SortingModule,
    TagsModule,
  ],
  providers: [CalendarEventsResolver, CalendarEventsService, TagsResolver],
})
export class CalendarEventsModule {}
