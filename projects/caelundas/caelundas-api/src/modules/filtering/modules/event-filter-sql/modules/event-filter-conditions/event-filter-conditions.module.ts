import { Module } from "@nestjs/common";

import { EventFilterConditionsService } from "./event-filter-conditions.service";

/**
 * Provides the building of a filter's SQL conditions.
 */
@Module({
  controllers: [],
  exports: [EventFilterConditionsService],
  imports: [],
  providers: [EventFilterConditionsService],
})
export class EventFilterConditionsModule {}
