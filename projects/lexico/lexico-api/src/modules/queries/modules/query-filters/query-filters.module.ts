import { Module } from "@nestjs/common";

import { QueryErrorsModule } from "../query-errors/query-errors.module";

import { QueryFiltersService } from "./query-filters.service";

/**
 * Query filters module: reads a filter tree against any set of attributes.
 */
@Module({
  controllers: [],
  exports: [QueryFiltersService],
  imports: [QueryErrorsModule],
  providers: [QueryFiltersService],
})
export class QueryFiltersModule {}
