import { Module } from "@nestjs/common";

import { FilteringModule } from "../filtering/filtering.module";
import { TagsModule } from "../tags/tags.module";

import { GroupingService } from "./grouping.service";
import { GroupableService } from "./modules/groupable/groupable.service";

/**
 * Grouping module: validates the grouping a query was given, compiles it to
 * SQL, and reads the isGroupable and isDefaultGroup flags that decide which
 * tags the Group strip offers.
 */
@Module({
  controllers: [],
  exports: [GroupableService, GroupingService],
  imports: [FilteringModule, TagsModule],
  providers: [GroupableService, GroupingService],
})
export class GroupingModule {}
