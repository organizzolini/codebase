import { Module } from "@nestjs/common";

import { EventsResolver } from "./events.resolver";
import { CalendarEventsModule } from "./modules/calendar-events/calendar-events.module";
import { EventsReadModule } from "./modules/events-read/events-read.module";
import { GroupingModule } from "./modules/grouping/grouping.module";
import { PagingModule } from "./modules/paging/paging.module";
import { SelectingModule } from "./modules/selecting/selecting.module";
import { TagsModule } from "./modules/tags/tags.module";
import { ViewsModule } from "./modules/views/views.module";

/**
 * Events module: serves the calendar's events, paged events, named views, tag
 * facets and dataset span over GraphQL, re-exporting `CalendarEventsModule`.
 */
@Module({
  controllers: [],
  exports: [CalendarEventsModule],
  imports: [
    CalendarEventsModule,
    EventsReadModule,
    GroupingModule,
    PagingModule,
    SelectingModule,
    TagsModule,
    ViewsModule,
  ],
  providers: [EventsResolver],
})
export class EventsModule {}
