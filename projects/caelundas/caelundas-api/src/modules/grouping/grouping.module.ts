import { Module } from "@nestjs/common";

import { TagsModule } from "../tags/tags.module";

import { GroupingService } from "./grouping.service";
import { GroupingExtrasService } from "./modules/extras/grouping-extras.service";
import { GroupableService } from "./modules/groupable/groupable.service";
import { GroupingLabelsService } from "./modules/labels/grouping-labels.service";
import { GroupingPeriodsService } from "./modules/periods/grouping-periods.service";
import { GroupingTreeService } from "./modules/tree/grouping-tree.service";

/**
 * Grouping module: validates the grouping a query was given, reads each
 * event's group keys, and reads the isGroupable and isDefaultGroup flags
 * that decide which tags the Group strip offers.
 */
@Module({
  controllers: [],
  exports: [
    GroupableService,
    GroupingExtrasService,
    GroupingLabelsService,
    GroupingService,
  ],
  imports: [TagsModule],
  providers: [
    GroupableService,
    GroupingExtrasService,
    GroupingLabelsService,
    GroupingPeriodsService,
    GroupingService,
    GroupingTreeService,
  ],
})
export class GroupingModule {}
