import { Module } from "@nestjs/common";

import { CalendarEventsFilterService } from "./calendar-events-filter.service";

/**
 * Filter item validation and translation module for calendarEvents.
 */
@Module({
  controllers: [],
  exports: [CalendarEventsFilterService],
  imports: [],
  providers: [CalendarEventsFilterService],
})
export class CalendarEventsFilterModule {}
