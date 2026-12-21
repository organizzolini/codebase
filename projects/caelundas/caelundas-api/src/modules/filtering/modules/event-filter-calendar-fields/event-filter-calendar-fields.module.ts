import { Module } from "@nestjs/common";

import { EventFilterValuesModule } from "../event-filter-values/event-filter-values.module";

import { EventFilterCalendarFieldsService } from "./event-filter-calendar-fields.service";
import { EventFilterTimeKeysModule } from "./modules/event-filter-time-keys/event-filter-time-keys.module";

/**
 * Event filter calendar fields module: turns a rule on a field an event's own columns give, the date, weekday, hour, duration, time periods and text, into a test of an event.
 */
@Module({
  controllers: [],
  exports: [EventFilterCalendarFieldsService, EventFilterTimeKeysModule],
  imports: [EventFilterTimeKeysModule, EventFilterValuesModule],
  providers: [EventFilterCalendarFieldsService],
})
export class EventFilterCalendarFieldsModule {}
