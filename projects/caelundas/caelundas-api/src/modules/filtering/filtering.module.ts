import { Module } from "@nestjs/common";

import { QuerySqlFilteringModule } from "@codebase/persistence";

import { FilteringService } from "./filtering.service";
import { EventFilterMapModule } from "./modules/event-filter-map/event-filter-map.module";
import { EventFilterTimeKeysModule } from "./modules/event-filter-time-keys/event-filter-time-keys.module";
import { EventFilterValuesModule } from "./modules/event-filter-values/event-filter-values.module";

/**
 * Filtering module: turns the filter a query was given into an SQL condition.
 */
@Module({
  controllers: [],
  exports: [EventFilterTimeKeysModule, FilteringService],
  imports: [
    EventFilterMapModule,
    EventFilterTimeKeysModule,
    EventFilterValuesModule,
    QuerySqlFilteringModule,
  ],
  providers: [FilteringService],
})
export class FilteringModule {}
