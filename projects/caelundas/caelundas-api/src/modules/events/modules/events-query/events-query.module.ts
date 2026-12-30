import { Module } from "@nestjs/common";

import { QuerySqlGroupingModule } from "@codebase/persistence";

import { FilteringModule } from "../../../filtering/filtering.module";
import { MeasuresModule } from "../../../metrics/modules/measures/measures.module";
import { MeasureSqlModule } from "../../../metrics/modules/measures/modules/measure-sql/measure-sql.module";
import { GroupingMapModule } from "../grouping/modules/grouping-map/grouping-map.module";
import { SortingModule } from "../sorting/sorting.module";

import { EventsQueryService } from "./events-query.service";
import { EventPageModule } from "./modules/event-page/event-page.module";
import { EventsSpanModule } from "./modules/events-span/events-span.module";
import { GroupOrderModule } from "./modules/group-order/group-order.module";

/**
 * Events query module: compiles a calendar events read to its one statement.
 */
@Module({
  controllers: [],
  exports: [EventsQueryService],
  imports: [
    EventPageModule,
    EventsSpanModule,
    FilteringModule,
    GroupingMapModule,
    GroupOrderModule,
    MeasuresModule,
    MeasureSqlModule,
    QuerySqlGroupingModule,
    SortingModule,
  ],
  providers: [EventsQueryService],
})
export class EventsQueryModule {}
