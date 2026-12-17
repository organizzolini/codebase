import { Module } from "@nestjs/common";

import { EventFilterValuesService } from "./event-filter-values.service";

/**
 * Event filter values module: reads the values a rule was given, keeping what its field can use.
 */
@Module({
  controllers: [],
  exports: [EventFilterValuesService],
  imports: [],
  providers: [EventFilterValuesService],
})
export class EventFilterValuesModule {}
