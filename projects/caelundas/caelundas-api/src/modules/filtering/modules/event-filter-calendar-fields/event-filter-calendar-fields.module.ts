import { Module } from "@nestjs/common";

import { EventFilterValuesModule } from "../event-filter-values/event-filter-values.module";

import { EventFilterCalendarFieldsService } from "./event-filter-calendar-fields.service";
import { EventFilterTimeKeysModule } from "./modules/event-filter-time-keys/event-filter-time-keys.module";

/**
 * Event filter calendar fields module: reads time-period attribute keys, what each stands for and the days it bounds.
 */
@Module({
  controllers: [],
  exports: [EventFilterCalendarFieldsService, EventFilterTimeKeysModule],
  imports: [EventFilterTimeKeysModule, EventFilterValuesModule],
  providers: [EventFilterCalendarFieldsService],
})
export class EventFilterCalendarFieldsModule {}
