import { Module } from "@nestjs/common";

import { QuerySqlFilterModule } from "@codebase/persistence";

import { EventFilterTimeKeysModule } from "../event-filter-time-keys/event-filter-time-keys.module";
import { EventFilterValuesModule } from "../event-filter-values/event-filter-values.module";

import { EventFilterMapService } from "./event-filter-map.service";

/**
 * Event filter map module: says how each field of a filter is stored.
 */
@Module({
  controllers: [],
  exports: [EventFilterMapService],
  imports: [
    EventFilterTimeKeysModule,
    EventFilterValuesModule,
    QuerySqlFilterModule,
  ],
  providers: [EventFilterMapService],
})
export class EventFilterMapModule {}
