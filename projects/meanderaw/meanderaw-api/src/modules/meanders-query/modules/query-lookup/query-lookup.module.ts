import { Module } from "@nestjs/common";

import { MeanderawDatabaseModule } from "@codebase/meanderaw-db";

import { QueryLookupService } from "./query-lookup.service";

/**
 * Query lookup module: resolves the attribute slugs a query names.
 */
@Module({
  controllers: [],
  exports: [QueryLookupService],
  imports: [MeanderawDatabaseModule],
  providers: [QueryLookupService],
})
export class QueryLookupModule {}
