import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { CalendarEvent, CalendarEventTag } from "@codebase/caelundas-db";

import { FilteringModule } from "../filtering/filtering.module";
import { TagsModule } from "../tags/tags.module";

import { EventsService } from "./events.service";
import { EventRecordsModule } from "./modules/event-records/event-records.module";
import { GroupingModule } from "./modules/grouping/grouping.module";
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
    EventRecordsModule,
    FilteringModule,
    GroupingModule,
    SortingModule,
    TagsModule,
  ],
  providers: [EventsService],
})
export class EventsModule {}
