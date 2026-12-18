import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { CalendarEvent, CalendarEventTag } from "@codebase/caelundas-db";

import { FilteringModule } from "../filtering/filtering.module";
import { GroupingModule } from "../grouping/grouping.module";
import { TagsModule } from "../tags/tags.module";

import { CalendarEventsService } from "./calendar-events.service";
import { SortingModule } from "./modules/sorting/sorting.module";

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
