import { Module } from "@nestjs/common";

import { QueryRootsService } from "./query-roots.service";

/**
 * Provides the replacing of a root in a query with its attributes.
 */
@Module({
  controllers: [],
  exports: [QueryRootsService],
  imports: [],
  providers: [QueryRootsService],
})
export class QueryRootsModule {}
