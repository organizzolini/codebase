import { Module } from "@nestjs/common";

import { TagsModule } from "../tags/tags.module";

import { FilteringService } from "./filtering.service";
import { EventFilterCalendarFieldsModule } from "./modules/event-filter-calendar-fields/event-filter-calendar-fields.module";
import { EventFilterNumbersModule } from "./modules/event-filter-numbers/event-filter-numbers.module";
import { EventFilterValuesModule } from "./modules/event-filter-values/event-filter-values.module";
import { FilterableModule } from "./modules/filterable/filterable.module";

/**
 * Filtering module: validates the filter a query was given, turns it into a
 * test of an event, and reads the isFilterable flag that decides which tags
 * the Filter strip offers.
 */
@Module({
  controllers: [],
  exports: [FilterableModule, FilteringService],
  imports: [
    FilterableModule,
    TagsModule,
    EventFilterValuesModule,
    EventFilterNumbersModule,
    EventFilterCalendarFieldsModule,
  ],
  providers: [FilteringService],
})
export class FilteringModule {}
