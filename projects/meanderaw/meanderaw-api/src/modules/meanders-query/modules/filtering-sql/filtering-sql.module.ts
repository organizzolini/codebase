import { Module } from "@nestjs/common";

import { FilteringSqlService } from "./filtering-sql.service";

/**
 * Filtering SQL module: turns a filter tree into SQL over the links.
 */
@Module({
  controllers: [],
  exports: [FilteringSqlService],
  imports: [],
  providers: [FilteringSqlService],
})
export class FilteringSqlModule {}
