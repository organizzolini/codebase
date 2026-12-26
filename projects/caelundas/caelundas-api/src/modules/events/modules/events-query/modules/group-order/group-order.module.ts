import { Module } from "@nestjs/common";

import { NaturalOrderModule } from "../../../../../attributes/modules/natural-order/natural-order.module";
import { GroupingModule } from "../../../grouping/grouping.module";

import { GroupOrderService } from "./group-order.service";

/**
 * Group order module: compiles the order a grouped read's groups page in.
 */
@Module({
  controllers: [],
  exports: [GroupOrderService],
  imports: [GroupingModule, NaturalOrderModule],
  providers: [GroupOrderService],
})
export class GroupOrderModule {}
