import { Module } from "@nestjs/common";

import { FilteringService } from "./filtering.service";
import { EventFilterCalendarFieldsModule } from "./modules/event-filter-calendar-fields/event-filter-calendar-fields.module";
import { EventFilterNumbersModule } from "./modules/event-filter-numbers/event-filter-numbers.module";
import { EventFilterValuesModule } from "./modules/event-filter-values/event-filter-values.module";

/**
 * Filtering module: validates the filter a query was given, turns it into a
 * test of an event.
 */
@Module({
  controllers: [],
  exports: [FilteringService],
  imports: [
    EventFilterValuesModule,
    EventFilterNumbersModule,
    EventFilterCalendarFieldsModule,
  ],
  providers: [FilteringService],
})
export class FilteringModule {}
