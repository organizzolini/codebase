import { Module } from "@nestjs/common";

import { TagsModule } from "../../../tags/tags.module";

import { SortingOrderModule } from "./modules/sorting-order/sorting-order.module";
import { SortingService } from "./sorting.service";

/**
 * Sorting module: reads the isSortable flag that decides which tags the Sort
 * strip offers.
 */
@Module({
  controllers: [],
  exports: [SortingService],
  imports: [SortingOrderModule, TagsModule],
  providers: [SortingService],
})
export class SortingModule {}
