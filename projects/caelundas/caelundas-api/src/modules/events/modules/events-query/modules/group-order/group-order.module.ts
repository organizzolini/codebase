import { Module } from "@nestjs/common";

import { MeasuresModule } from "../../../../../metrics/modules/measures/measures.module";
import { NaturalOrderModule } from "../../../../../tags/modules/natural-order/natural-order.module";
import { GroupingModule } from "../../../grouping/grouping.module";

import { GroupOrderService } from "./group-order.service";

/**
 * Group order module: compiles the order a grouped read's groups page in.
 */
@Module({
  controllers: [],
  exports: [GroupOrderService],
  imports: [GroupingModule, MeasuresModule, NaturalOrderModule],
  providers: [GroupOrderService],
})
export class GroupOrderModule {}
