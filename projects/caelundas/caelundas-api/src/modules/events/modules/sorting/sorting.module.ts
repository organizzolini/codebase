import { Module } from "@nestjs/common";

import { TagsModule } from "../../../tags/tags.module";

import { SortingOrderService } from "./modules/order/sorting-order.service";
import { SortingService } from "./sorting.service";

/**
 * Sorting module: reads the isSortable flag that decides which tags the Sort
 * strip offers.
 */
@Module({
  controllers: [],
  exports: [SortingService],
  imports: [TagsModule],
  providers: [SortingOrderService, SortingService],
})
export class SortingModule {}
