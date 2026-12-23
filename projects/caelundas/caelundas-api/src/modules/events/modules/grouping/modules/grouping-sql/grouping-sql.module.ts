import { Module } from "@nestjs/common";

import { GroupingPeriodsModule } from "../grouping-periods/grouping-periods.module";

import { GroupingSqlService } from "./grouping-sql.service";

/**
 * Grouping SQL module: compiles grouping levels to relations of the group keys each event falls in.
 */
@Module({
  controllers: [],
  exports: [GroupingSqlService],
  imports: [GroupingPeriodsModule],
  providers: [GroupingSqlService],
})
export class GroupingSqlModule {}
