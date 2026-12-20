import { Module } from "@nestjs/common";

import { NaturalOrderModule } from "../../../../../tags/modules/natural-order/natural-order.module";
import { GroupingPeriodsModule } from "../grouping-periods/grouping-periods.module";

import { GroupingTreeService } from "./grouping-tree.service";

/**
 * Grouping tree module: builds the tree of groups the events fall in, a level of nodes at a time.
 */
@Module({
  controllers: [],
  exports: [GroupingTreeService],
  imports: [GroupingPeriodsModule, NaturalOrderModule],
  providers: [GroupingTreeService],
})
export class GroupingTreeModule {}
