import { Module } from "@nestjs/common";

import { NumberPageSqlService } from "./number-page-sql.service";

/**
 * Number page SQL module: orders and pages the numbers a query keeps.
 */
@Module({
  controllers: [],
  exports: [NumberPageSqlService],
  imports: [],
  providers: [NumberPageSqlService],
})
export class NumberPageSqlModule {}
