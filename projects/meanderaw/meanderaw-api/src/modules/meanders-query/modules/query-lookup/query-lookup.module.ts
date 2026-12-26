import { Module } from "@nestjs/common";

import { QueryRootsModule } from "@codebase/interface";
import { MeanderawDatabaseModule } from "@codebase/meanderaw-db";
import { AnalyticalIngestModule } from "@codebase/persistence";

import { QueryLookupService } from "./query-lookup.service";

/**
 * Query lookup module: resolves the attribute slugs a query names, or refuses them.
 */
@Module({
  controllers: [],
  exports: [QueryLookupService],
  imports: [MeanderawDatabaseModule, AnalyticalIngestModule, QueryRootsModule],
  providers: [QueryLookupService],
})
export class QueryLookupModule {}
