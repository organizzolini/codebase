import { Module } from "@nestjs/common";

import { CalendarEventsResolver } from "./calendar-events.resolver";
import { CalendarAttributesModule } from "./modules/calendar-attributes/calendar-attributes.module";
import { CalendarEventsReadModule } from "./modules/calendar-events-read/calendar-events-read.module";

/**
 * Calendar events module: serves the calendarEvents and attributes GraphQL queries.
 */
@Module({
  controllers: [],
  exports: [CalendarEventsReadModule],
  imports: [CalendarEventsReadModule, CalendarAttributesModule],
  providers: [CalendarEventsResolver],
})
export class CalendarEventsModule {}
