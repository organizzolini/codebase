import { Module } from "@nestjs/common";

import { EventsModule } from "../events/events.module";
import { PaginationModule } from "../events/modules/pagination/pagination.module";
import { SelectionModule } from "../events/modules/selection/selection.module";
import { SortingModule } from "../events/modules/sorting/sorting.module";
import { GroupingModule } from "../grouping/grouping.module";
import { MeasuresModule } from "../metrics/modules/measures/measures.module";
import { TagsModule } from "../tags/tags.module";

import { CalendarEventsResolver } from "./calendar-events.resolver";
import { CalendarEventsService } from "./calendar-events.service";
import { CalendarEventsInputModule } from "./modules/calendar-events-input/calendar-events-input.module";
import { CalendarEventsMeasureModule } from "./modules/calendar-events-measure/calendar-events-measure.module";
import { CalendarTagsModule } from "./modules/calendar-tags/calendar-tags.module";

/**
 * Calendar events module: serves the calendarEvents and tags GraphQL queries.
 */
@Module({
  controllers: [],
  exports: [CalendarEventsService],
  imports: [
    CalendarEventsInputModule,
    CalendarEventsMeasureModule,
    CalendarTagsModule,
    EventsModule,
    GroupingModule,
    MeasuresModule,
    PaginationModule,
    SelectionModule,
    SortingModule,
    TagsModule,
  ],
  providers: [CalendarEventsResolver, CalendarEventsService],
})
export class CalendarEventsModule {}
