import { Module } from "@nestjs/common";

import { QueryRootsModule } from "@codebase/interface";

import { QueryErrorsModule } from "./modules/query-errors/query-errors.module";
import { QueriesService } from "./queries.service";

/**
 * Queries module: checks a query against any set of attributes.
 */
@Module({
  controllers: [],
  exports: [QueriesService],
  imports: [QueryErrorsModule, QueryRootsModule],
  providers: [QueriesService],
})
export class QueriesModule {}
