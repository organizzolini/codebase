import { Module } from "@nestjs/common";

import { NaturalOrderModule } from "../../../tags/modules/natural-order/natural-order.module";

import { GroupingTreeService } from "./grouping-tree.service";

/**
 * Grouping tree module: builds the tree of groups the events fall in, a level of nodes at a time.
 */
@Module({
  controllers: [],
  exports: [GroupingTreeService],
  imports: [NaturalOrderModule],
  providers: [GroupingTreeService],
})
export class GroupingTreeModule {}
