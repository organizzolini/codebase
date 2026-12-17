import { Module } from "@nestjs/common";

import { TagsModule } from "../tags/tags.module";

import { GroupingService } from "./grouping.service";
import { GroupableModule } from "./modules/groupable/groupable.module";
import { GroupingLabelsModule } from "./modules/grouping-labels/grouping-labels.module";
import { GroupingPeriodsModule } from "./modules/grouping-periods/grouping-periods.module";
import { GroupingTreeModule } from "./modules/grouping-tree/grouping-tree.module";

/**
 * Grouping module: validates the grouping a query was given, reads each
 * event's group keys, and reads the isGroupable and isDefaultGroup flags
 * that decide which tags the Group strip offers.
 */
@Module({
  controllers: [],
  exports: [GroupableModule, GroupingLabelsModule, GroupingService],
  imports: [
    GroupableModule,
    TagsModule,
    GroupingLabelsModule,
    GroupingTreeModule,
    GroupingPeriodsModule,
  ],
  providers: [GroupingService],
})
export class GroupingModule {}
