import { Module } from "@nestjs/common";

import { EventFilterValuesModule } from "../event-filter-values/event-filter-values.module";

import { EventFilterNumbersService } from "./event-filter-numbers.service";

/**
 * Event filter numbers module: reads the number comparisons a rule names, on an event's hour, its duration and the number an attribute's name ends in.
 */
@Module({
  controllers: [],
  exports: [EventFilterNumbersService],
  imports: [EventFilterValuesModule],
  providers: [EventFilterNumbersService],
})
export class EventFilterNumbersModule {}
