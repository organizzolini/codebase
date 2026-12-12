import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { CalendarEvent, CalendarEventTag } from "@codebase/caelundas-db";

import { FilteringModule } from "../filtering/filtering.module";
import { GroupingModule } from "../grouping/grouping.module";
import { TagsModule } from "../tags/tags.module";

import { EventsResolver } from "./events.resolver";
import { EventsService } from "./events.service";
import { PagingModule } from "./modules/paging/paging.module";
import { SelectingModule } from "./modules/selecting/selecting.module";
import { SortingModule } from "./modules/sorting/sorting.module";

/**
 * Events module: reads the calendar's events, tag facets and dataset span
 * from the Caelundas Postgres, through the connection that
 * `CaelundasDatabaseModule` opens.
 */
@Module({
  controllers: [],
  exports: [EventsService],
  imports: [
    TypeOrmModule.forFeature([CalendarEvent, CalendarEventTag]),
    FilteringModule,
    GroupingModule,
    PagingModule,
    SelectingModule,
    SortingModule,
    TagsModule,
  ],
  providers: [EventsResolver, EventsService],
})
export class EventsModule {}
