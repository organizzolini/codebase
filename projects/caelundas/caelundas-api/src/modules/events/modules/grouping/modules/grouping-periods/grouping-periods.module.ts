import { Module } from "@nestjs/common";

import { GroupingPeriodsService } from "./grouping-periods.service";

/**
 * Grouping periods module: lists the days, weeks, months and years a range of days covers.
 */
@Module({
  controllers: [],
  exports: [GroupingPeriodsService],
  imports: [],
  providers: [GroupingPeriodsService],
})
export class GroupingPeriodsModule {}
