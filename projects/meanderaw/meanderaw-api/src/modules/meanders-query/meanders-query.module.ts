import { Module } from "@nestjs/common";

import { MeanderawDatabaseModule } from "@codebase/meanderaw-db";

import { MeandersModule } from "../meanders/meanders.module";

import { MeandersQueryResolver } from "./meanders-query.resolver";
import { MeandersQueryService } from "./meanders-query.service";
import { FilteringSqlModule } from "./modules/filtering-sql/filtering-sql.module";
import { GroupingSqlModule } from "./modules/grouping-sql/grouping-sql.module";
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
    FilteringSqlModule,
    GroupingSqlModule,
    MeanderawDatabaseModule,
    MeandersModule,
    QueryLookupModule,
    SortingSqlModule,
  ],
  providers: [MeandersQueryResolver, MeandersQueryService],
})
export class MeandersQueryModule {}
