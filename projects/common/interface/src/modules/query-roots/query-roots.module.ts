import { Module } from "@nestjs/common";

import { QueryPathsModule } from "./modules/query-paths/query-paths.module";
import { QueryRootsService } from "./query-roots.service";

/**
 * Provides the replacing of a root in a query with its attributes, and, through
 * `QueryPathsModule`, the reading of several opened paths as one query.
 */
@Module({
  controllers: [],
  exports: [QueryPathsModule, QueryRootsService],
  imports: [QueryPathsModule],
  providers: [QueryRootsService],
})
export class QueryRootsModule {}
