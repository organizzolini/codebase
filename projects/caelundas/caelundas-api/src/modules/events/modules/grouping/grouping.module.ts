import { Module } from "@nestjs/common";

import { TagsModule } from "../../../tags/tags.module";

import { GroupingService } from "./grouping.service";
import { GroupingPeriodsModule } from "./modules/grouping-periods/grouping-periods.module";
import { GroupingSqlModule } from "./modules/grouping-sql/grouping-sql.module";

/**
 * Grouping module: validates the grouping a query was given, enforces
 * isGroupable, and names and ranks the groups the grouping SQL gives.
 */
@Module({
  controllers: [],
  exports: [GroupingPeriodsModule, GroupingService, GroupingSqlModule],
  imports: [GroupingPeriodsModule, GroupingSqlModule, TagsModule],
  providers: [GroupingService],
})
export class GroupingModule {}
