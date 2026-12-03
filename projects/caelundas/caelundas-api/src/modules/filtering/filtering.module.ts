import { Module } from "@nestjs/common";

import { TagsModule } from "../tags/tags.module";

import { FilteringService } from "./filtering.service";
import { FilterableService } from "./modules/filterable/filterable.service";
import { EventFilterCalendarFieldsService } from "./modules/query-building/event-filter-calendar-fields.service";
import { EventFilterParametersService } from "./modules/query-building/event-filter-parameters.service";
import { EventFilterNumbersService } from "./modules/values/event-filter-numbers.service";
import { EventFilterValuesService } from "./modules/values/event-filter-values.service";

/**
 * Filtering module: validates the filter a query was given, compiles it to
 * SQL, and reads the isFilterable flag that decides which tags the Filter
 * strip offers.
 */
@Module({
  controllers: [],
  exports: [EventFilterParametersService, FilterableService, FilteringService],
  imports: [TagsModule],
  providers: [
    EventFilterCalendarFieldsService,
    EventFilterNumbersService,
    EventFilterParametersService,
    EventFilterValuesService,
    FilterableService,
    FilteringService,
  ],
})
export class FilteringModule {}
