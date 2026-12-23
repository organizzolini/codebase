import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { CalendarEvent, CalendarEventTag } from "@codebase/caelundas-db";

import { TagsModule } from "../tags/tags.module";

import { EventsService } from "./events.service";
import { EventsQueryModule } from "./modules/events-query/events-query.module";

/**
 * Events module: reads the calendar's events, tag facets and dataset zone
 * from the Caelundas Postgres, through the connection that
 * `CaelundasDatabaseModule` opens.
 */
@Module({
  controllers: [],
  exports: [EventsService],
  imports: [
    TypeOrmModule.forFeature([CalendarEvent, CalendarEventTag]),
    EventsQueryModule,
    TagsModule,
  ],
  providers: [EventsService],
})
export class EventsModule {}
