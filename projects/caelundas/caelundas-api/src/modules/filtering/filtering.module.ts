import { Module } from "@nestjs/common";

import { TagsModule } from "../tags/tags.module";

import { FilteringService } from "./filtering.service";
import { FilterableService } from "./modules/filterable/filterable.service";
import { EventFilterCalendarFieldsService } from "./modules/predicates/event-filter-calendar-fields.service";
import { FilteringReadService } from "./modules/read/filtering-read.service";
import { EventFilterNumbersService } from "./modules/values/event-filter-numbers.service";
import { EventFilterValuesService } from "./modules/values/event-filter-values.service";

/**
 * Filtering module: validates the filter a query was given, turns it into a
 * test of an event, and reads the isFilterable flag that decides which tags
 * the Filter strip offers.
 */
@Module({
  controllers: [],
  exports: [FilterableService, FilteringReadService, FilteringService],
  imports: [TagsModule],
  providers: [
    EventFilterCalendarFieldsService,
    EventFilterNumbersService,
    EventFilterValuesService,
    FilterableService,
    FilteringReadService,
    FilteringService,
  ],
})
export class FilteringModule {}
