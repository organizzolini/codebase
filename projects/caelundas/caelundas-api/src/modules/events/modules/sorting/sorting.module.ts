import { Module } from "@nestjs/common";

import { AttributesModule } from "../../../attributes/attributes.module";
import { NaturalOrderModule } from "../../../attributes/modules/natural-order/natural-order.module";
import { MeasuresModule } from "../../../metrics/modules/measures/measures.module";

import { SortingService } from "./sorting.service";

/**
 * Sorting module: reads the isSortable flag that decides which attributes the Sort
 * strip offers, and orders events and groups.
 */
@Module({
  controllers: [],
  exports: [SortingService],
  imports: [MeasuresModule, NaturalOrderModule, AttributesModule],
  providers: [SortingService],
})
export class SortingModule {}
