import { Module } from "@nestjs/common";

import { SortingSqlService } from "./sorting-sql.service";

/**
 * Sorting SQL module: orders and pages the numbers a filter keeps.
 */
@Module({
  controllers: [],
  exports: [SortingSqlService],
  imports: [],
  providers: [SortingSqlService],
})
export class SortingSqlModule {}
