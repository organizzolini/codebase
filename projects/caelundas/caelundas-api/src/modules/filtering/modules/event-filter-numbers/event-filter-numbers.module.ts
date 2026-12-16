import { Module } from "@nestjs/common";

import { EventFilterValuesModule } from "../event-filter-values/event-filter-values.module";

import { EventFilterNumbersService } from "./event-filter-numbers.service";

/**
 * Event filter numbers module: compares the numbers a rule names with an event's: its hour, its duration and the number a tag's name ends in.
 */
@Module({
  controllers: [],
  exports: [EventFilterNumbersService],
  imports: [EventFilterValuesModule],
  providers: [EventFilterNumbersService],
})
export class EventFilterNumbersModule {}
