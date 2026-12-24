import { Module } from "@nestjs/common";

import { FilteringSqlModule } from "../filtering-sql/filtering-sql.module";

import { GroupingSqlService } from "./grouping-sql.service";

/**
 * Grouping SQL module: turns a level into its headings, measures and metrics.
 */
@Module({
  controllers: [],
  exports: [GroupingSqlService],
  imports: [FilteringSqlModule],
  providers: [GroupingSqlService],
})
export class GroupingSqlModule {}
