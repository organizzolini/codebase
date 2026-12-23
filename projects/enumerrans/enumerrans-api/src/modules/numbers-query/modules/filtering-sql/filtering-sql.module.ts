import { Module } from "@nestjs/common";

import { FilteringSqlService } from "./filtering-sql.service";

/**
 * Filtering SQL module: turns a filter tree and a path into SQL.
 */
@Module({
  controllers: [],
  exports: [FilteringSqlService],
  imports: [],
  providers: [FilteringSqlService],
})
export class FilteringSqlModule {}
