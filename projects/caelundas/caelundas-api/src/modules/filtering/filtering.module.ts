import { Module } from "@nestjs/common";

import { FilteringService } from "./filtering.service";
import { EventFilterCalendarFieldsModule } from "./modules/event-filter-calendar-fields/event-filter-calendar-fields.module";
import { EventFilterNumbersModule } from "./modules/event-filter-numbers/event-filter-numbers.module";
import { EventFilterSqlModule } from "./modules/event-filter-sql/event-filter-sql.module";
import { EventFilterValuesModule } from "./modules/event-filter-values/event-filter-values.module";

/**
 * Filtering module: validates the filter a query was given, turns it into an
 * SQL condition.
 */
@Module({
  controllers: [],
  exports: [EventFilterSqlModule, FilteringService],
  imports: [
    EventFilterValuesModule,
    EventFilterNumbersModule,
    EventFilterCalendarFieldsModule,
    EventFilterSqlModule,
  ],
  providers: [FilteringService],
})
export class FilteringModule {}
