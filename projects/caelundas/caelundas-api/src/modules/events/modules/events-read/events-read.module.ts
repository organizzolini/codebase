import { Module } from "@nestjs/common";

import { CalendarEventsModule } from "../calendar-events/calendar-events.module";
import { GroupingModule } from "../grouping/grouping.module";
import { PagingModule } from "../paging/paging.module";
import { SelectingModule } from "../selecting/selecting.module";
import { TagsModule } from "../tags/tags.module";

import { EventsReadService } from "./events-read.service";
import { FilteringReadModule } from "./modules/filtering-read/filtering-read.module";

/**
 * Events read module: reads the events of a paged query after cleaning its
 * sort, selection, filter, grouping and page.
 */
@Module({
  controllers: [],
  exports: [EventsReadService],
  imports: [
    CalendarEventsModule,
    FilteringReadModule,
    GroupingModule,
    PagingModule,
    SelectingModule,
    TagsModule,
  ],
  providers: [EventsReadService],
})
export class EventsReadModule {}
