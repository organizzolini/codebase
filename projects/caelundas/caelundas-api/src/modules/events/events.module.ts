import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { CalendarEvent, CalendarEventTag } from "@codebase/caelundas-db";

import { FilteringModule } from "../filtering/filtering.module";
import { GroupingModule } from "../grouping/grouping.module";
import { PagingModule } from "../paging/paging.module";
import { SelectingModule } from "../selecting/selecting.module";
import { SortingModule } from "../sorting/sorting.module";
import { TagsModule } from "../tags/tags.module";

import { EventsResolver } from "./events.resolver";
import { EventsService } from "./events.service";
import { EventsReadService } from "./modules/events-read/events-read.service";

/**
 * Events module: reads the calendar's events, tag facets and dataset span
 * from the Caelundas Postgres, through the connection that
 * `CaelundasDatabaseModule` opens.
 */
@Module({
  controllers: [],
  exports: [EventsReadService, EventsService],
  imports: [
    TypeOrmModule.forFeature([CalendarEvent, CalendarEventTag]),
    FilteringModule,
    GroupingModule,
    PagingModule,
    SelectingModule,
    SortingModule,
    TagsModule,
  ],
  providers: [EventsReadService, EventsResolver, EventsService],
})
export class EventsModule {}
