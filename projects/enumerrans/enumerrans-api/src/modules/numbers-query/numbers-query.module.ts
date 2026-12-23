import { Module } from "@nestjs/common";

import { FilteringSqlModule } from "./modules/filtering-sql/filtering-sql.module";
import { GroupingSqlModule } from "./modules/grouping-sql/grouping-sql.module";
import { NumberPageSqlModule } from "./modules/number-page-sql/number-page-sql.module";
import { NumbersQueryService } from "./numbers-query.service";

/**
 * Numbers query module: compiles the numbers page into SQL over the tags.
 */
@Module({
  controllers: [],
  exports: [NumbersQueryService],
  imports: [FilteringSqlModule, GroupingSqlModule, NumberPageSqlModule],
  providers: [NumbersQueryService],
})
export class NumbersQueryModule {}
