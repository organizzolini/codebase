import { Module } from "@nestjs/common";

import { FilteringModule } from "../../../filtering/filtering.module";
import { EventFilterSqlModule } from "../../../filtering/modules/event-filter-sql/event-filter-sql.module";
import { MeasuresModule } from "../../../metrics/modules/measures/measures.module";
import { MeasureSqlModule } from "../../../metrics/modules/measures/modules/measure-sql/measure-sql.module";
import { GroupingSqlModule } from "../grouping/modules/grouping-sql/grouping-sql.module";
import { SortingModule } from "../sorting/sorting.module";

import { EventsQueryService } from "./events-query.service";
import { EventsSpanModule } from "./modules/events-span/events-span.module";
import { GroupOrderModule } from "./modules/group-order/group-order.module";

/**
 * Events query module: compiles a calendar events read to its one statement.
 */
@Module({
  controllers: [],
  exports: [EventsQueryService],
  imports: [
    EventFilterSqlModule,
    EventsSpanModule,
    FilteringModule,
    GroupingSqlModule,
    GroupOrderModule,
    MeasuresModule,
    MeasureSqlModule,
    SortingModule,
  ],
  providers: [EventsQueryService],
})
export class EventsQueryModule {}
