import { Module } from "@nestjs/common";

import { TagsModule } from "../../../tags/tags.module";

import { GroupingService } from "./grouping.service";
import { GroupingPeriodsModule } from "./modules/grouping-periods/grouping-periods.module";
import { GroupingSqlModule } from "./modules/grouping-sql/grouping-sql.module";
import { GroupingTreeModule } from "./modules/grouping-tree/grouping-tree.module";

/**
 * Grouping module: validates the grouping a query was given, enforces
 * isGroupable, reads each event's group keys, and builds the group tree.
 */
@Module({
  controllers: [],
  exports: [GroupingPeriodsModule, GroupingService, GroupingSqlModule],
  imports: [
    GroupingPeriodsModule,
    GroupingSqlModule,
    GroupingTreeModule,
    TagsModule,
  ],
  providers: [GroupingService],
})
export class GroupingModule {}
