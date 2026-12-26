import { Module } from "@nestjs/common";

import { EventFilterValuesModule } from "../../../event-filter-values/event-filter-values.module";

import { EventFilterTimeKeysService } from "./event-filter-time-keys.service";

/**
 * Event filter time keys module: parses time-period attribute keys and reads their bounding date ranges.
 */
@Module({
  controllers: [],
  exports: [EventFilterTimeKeysService],
  imports: [EventFilterValuesModule],
  providers: [EventFilterTimeKeysService],
})
export class EventFilterTimeKeysModule {}
