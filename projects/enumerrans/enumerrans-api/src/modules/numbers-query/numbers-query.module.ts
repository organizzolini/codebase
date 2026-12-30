import { Module } from "@nestjs/common";

import {
  QuerySqlFilteringModule,
  QuerySqlGroupingModule,
  QuerySqlPaginationModule,
} from "@codebase/persistence";

import { RequestsModule } from "../requests/requests.module";

import { NumbersCheckModule } from "./modules/numbers-check/numbers-check.module";
import { NumbersMapModule } from "./modules/numbers-map/numbers-map.module";
import { NumbersQueryService } from "./numbers-query.service";

/**
 * Numbers query module: compiles the numbers page into SQL over the tags.
 */
@Module({
  controllers: [],
  exports: [NumbersQueryService],
  imports: [
    NumbersCheckModule,
    NumbersMapModule,
    RequestsModule,
    QuerySqlFilteringModule,
    QuerySqlGroupingModule,
    QuerySqlPaginationModule,
  ],
  providers: [NumbersQueryService],
})
export class NumbersQueryModule {}
