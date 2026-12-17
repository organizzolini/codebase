import { Module } from "@nestjs/common";

import { TagsModule } from "../../../../../tags/tags.module";

import { SortingOrderService } from "./sorting-order.service";

/**
 * Sorting order module: orders events and groups by the levels of a sort.
 */
@Module({
  controllers: [],
  exports: [SortingOrderService],
  imports: [TagsModule],
  providers: [SortingOrderService],
})
export class SortingOrderModule {}
