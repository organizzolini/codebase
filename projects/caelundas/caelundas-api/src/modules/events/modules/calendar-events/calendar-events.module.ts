import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { CalendarEvent, CalendarEventTag } from "@codebase/caelundas-db";

import { FilteringModule } from "../filtering/filtering.module";
import { GroupingModule } from "../grouping/grouping.module";
import { SortingModule } from "../sorting/sorting.module";
import { TagsModule } from "../tags/tags.module";

import { CalendarEventsService } from "./calendar-events.service";

/**
 * Calendar events module: reads the calendar's events, tag facets and dataset
 * span from the Caelundas Postgres through TypeORM repositories.
 */
@Module({
  controllers: [],
  exports: [CalendarEventsService],
  imports: [
    TypeOrmModule.forFeature([CalendarEvent, CalendarEventTag]),
    FilteringModule,
    GroupingModule,
    SortingModule,
    TagsModule,
  ],
  providers: [CalendarEventsService],
})
export class CalendarEventsModule {}
