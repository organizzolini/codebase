import { Module } from "@nestjs/common";

import { EventFilterValuesModule } from "../../../../../../../filtering/modules/event-filter-values/event-filter-values.module";

import { CalendarEventsSpansService } from "./calendar-events-spans.service";

/**
 * Validation of the day spans a calendarEvents selection counts.
 */
@Module({
  controllers: [],
  exports: [CalendarEventsSpansService],
  imports: [EventFilterValuesModule],
  providers: [CalendarEventsSpansService],
})
export class CalendarEventsSpansModule {}
