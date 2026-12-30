import { Module } from "@nestjs/common";

import { QueryPathsModule } from "@codebase/interface";
import { MeanderawDatabaseModule } from "@codebase/meanderaw-db";
import {
  AnalyticalIngestModule,
  QuerySqlGroupingModule,
  QuerySqlPaginationModule,
} from "@codebase/persistence";

import { MeandersModule } from "../meanders/meanders.module";

import { MeandersQueryResolver } from "./meanders-query.resolver";
import { MeandersQueryService } from "./meanders-query.service";
import { MeandersCheckModule } from "./modules/meanders-check/meanders-check.module";
import { MeandersHeadingsModule } from "./modules/meanders-headings/meanders-headings.module";
import { MeandersMapModule } from "./modules/meanders-map/meanders-map.module";
import { QueryLookupModule } from "./modules/query-lookup/query-lookup.module";

/**
 * Serves `meanders` and `meandersByPath` from the DuckLake copies, and, through
 * `MeandersModule`, each meander's drawing.
 */
@Module({
  controllers: [],
  exports: [MeandersQueryService],
  imports: [
    MeanderawDatabaseModule,
    MeandersCheckModule,
    MeandersHeadingsModule,
    MeandersMapModule,
    MeandersModule,
    QueryLookupModule,
    QueryPathsModule,
    AnalyticalIngestModule,
    QuerySqlGroupingModule,
    QuerySqlPaginationModule,
  ],
  providers: [MeandersQueryResolver, MeandersQueryService],
})
export class MeandersQueryModule {}
