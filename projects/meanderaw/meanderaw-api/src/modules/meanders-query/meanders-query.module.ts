import { Module } from "@nestjs/common";

import { MeanderawDatabaseModule } from "@codebase/meanderaw-db";

import { MeandersModule } from "../meanders/meanders.module";

import { MeandersQueryResolver } from "./meanders-query.resolver";
import { MeandersQueryService } from "./meanders-query.service";
import { GroupingSqlModule } from "./modules/grouping-sql/grouping-sql.module";
import { MeandersCheckModule } from "./modules/meanders-check/meanders-check.module";
import { MeandersMapModule } from "./modules/meanders-map/meanders-map.module";
import { QueryLookupModule } from "./modules/query-lookup/query-lookup.module";
import { SortingSqlModule } from "./modules/sorting-sql/sorting-sql.module";

/**
 * Serves the `meanders` query from the DuckLake copies, and, through
 * `MeandersModule`, each meander's drawing.
 */
@Module({
  controllers: [],
  exports: [MeandersQueryService],
  imports: [
    GroupingSqlModule,
    MeanderawDatabaseModule,
    MeandersCheckModule,
    MeandersMapModule,
    MeandersModule,
    QueryLookupModule,
    SortingSqlModule,
  ],
  providers: [MeandersQueryResolver, MeandersQueryService],
})
export class MeandersQueryModule {}
