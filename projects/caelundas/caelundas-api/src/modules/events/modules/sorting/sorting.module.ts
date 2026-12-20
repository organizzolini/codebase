import { Module } from "@nestjs/common";

import { NaturalOrderModule } from "../../../tags/modules/natural-order/natural-order.module";
import { TagsModule } from "../../../tags/tags.module";

import { SortingService } from "./sorting.service";

/**
 * Sorting module: reads the isSortable flag that decides which tags the Sort
 * strip offers, and orders events and groups.
 */
@Module({
  controllers: [],
  exports: [SortingService],
  imports: [NaturalOrderModule, TagsModule],
  providers: [SortingService],
})
export class SortingModule {}
