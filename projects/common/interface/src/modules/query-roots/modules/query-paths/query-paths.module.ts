import { Module } from "@nestjs/common";

import { QueryPathsService } from "./query-paths.service";

/**
 * Provides the reading of several opened paths as one query.
 */
@Module({
  controllers: [],
  exports: [QueryPathsService],
  imports: [],
  providers: [QueryPathsService],
})
export class QueryPathsModule {}
