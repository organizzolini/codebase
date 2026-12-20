import { Module } from "@nestjs/common";

import { CalendarEventsResolver } from "./calendar-events.resolver";
import { CalendarEventsReadModule } from "./modules/calendar-events-read/calendar-events-read.module";
import { CalendarTagsModule } from "./modules/calendar-tags/calendar-tags.module";

/**
 * Calendar events module: serves the calendarEvents and tags GraphQL queries.
 */
@Module({
  controllers: [],
  exports: [CalendarEventsReadModule],
  imports: [CalendarEventsReadModule, CalendarTagsModule],
  providers: [CalendarEventsResolver],
})
export class CalendarEventsModule {}
