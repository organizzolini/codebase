import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { CalendarEvent, CalendarEventAttribute } from "@codebase/caelundas-db";

import { AttributesModule } from "../attributes/attributes.module";

import { EventsService } from "./events.service";
import { EventsQueryModule } from "./modules/events-query/events-query.module";

/**
 * Events module: reads the calendar's events and attribute facets from the
 * Caelundas Postgres, through the connection that
 * `CaelundasDatabaseModule` opens.
 */
@Module({
  controllers: [],
  exports: [EventsService],
  imports: [
    TypeOrmModule.forFeature([CalendarEvent, CalendarEventAttribute]),
    EventsQueryModule,
    AttributesModule,
  ],
  providers: [EventsService],
})
export class EventsModule {}
