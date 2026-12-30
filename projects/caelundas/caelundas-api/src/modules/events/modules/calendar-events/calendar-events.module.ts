import { Module } from "@nestjs/common";

import { QueryPathsModule } from "@codebase/interface";

import { CalendarEventsResolver } from "./calendar-events.resolver";
import { CalendarAttributesModule } from "./modules/calendar-attributes/calendar-attributes.module";
import { CalendarEventsReadModule } from "./modules/calendar-events-read/calendar-events-read.module";

/**
 * Calendar events module: serves the calendarEvents, calendarEventsByPath and attributes
 * GraphQL queries.
 */
@Module({
  controllers: [],
  exports: [CalendarEventsReadModule],
  imports: [
    CalendarEventsReadModule,
    CalendarAttributesModule,
    QueryPathsModule,
  ],
  providers: [CalendarEventsResolver],
})
export class CalendarEventsModule {}
