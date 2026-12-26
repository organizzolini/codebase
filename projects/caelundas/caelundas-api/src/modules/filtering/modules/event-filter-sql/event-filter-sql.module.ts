import { Module } from "@nestjs/common";

import { EventFilterCalendarFieldsModule } from "../event-filter-calendar-fields/event-filter-calendar-fields.module";
import { EventFilterNumbersModule } from "../event-filter-numbers/event-filter-numbers.module";
import { EventFilterValuesModule } from "../event-filter-values/event-filter-values.module";

import { EventFilterSqlService } from "./event-filter-sql.service";
import { EventFilterConditionsModule } from "./modules/event-filter-conditions/event-filter-conditions.module";

/**
 * Event filter SQL module: compiles a filter to a condition DuckDB runs over the analytical tables.
 */
@Module({
  controllers: [],
  exports: [EventFilterSqlService],
  imports: [
    EventFilterCalendarFieldsModule,
    EventFilterNumbersModule,
    EventFilterValuesModule,
    EventFilterConditionsModule,
  ],
  providers: [EventFilterSqlService],
})
export class EventFilterSqlModule {}
