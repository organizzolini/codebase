import { Module } from "@nestjs/common";

import { TagsModule } from "../tags/tags.module";

import { GroupingService } from "./grouping.service";
import { GroupableService } from "./modules/groupable/groupable.service";
import { GroupingLabelsService } from "./modules/labels/grouping-labels.service";

/**
 * Grouping module: validates the grouping a query was given, reads each
 * event's group keys, and reads the isGroupable and isDefaultGroup flags
 * that decide which tags the Group strip offers.
 */
@Module({
  controllers: [],
  exports: [GroupableService, GroupingService],
  imports: [TagsModule],
  providers: [GroupableService, GroupingLabelsService, GroupingService],
})
export class GroupingModule {}
