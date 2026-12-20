import { Module } from "@nestjs/common";

import { EventFilterValuesModule } from "../../../event-filter-values/event-filter-values.module";

import { EventFilterTimeKeysService } from "./event-filter-time-keys.service";

/**
 * Event filter time keys module: parses and compiles time-period tag keys and date bounds.
 */
@Module({
  controllers: [],
  exports: [EventFilterTimeKeysService],
  imports: [EventFilterValuesModule],
  providers: [EventFilterTimeKeysService],
})
export class EventFilterTimeKeysModule {}
