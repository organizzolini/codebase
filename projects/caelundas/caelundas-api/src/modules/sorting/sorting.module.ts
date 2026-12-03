import { Module } from "@nestjs/common";

import { SortingService } from "./sorting.service";

/**
 * Sorting module: reads the isSortable flag that decides which tags the Sort
 * strip offers.
 */
@Module({
  controllers: [],
  exports: [SortingService],
  imports: [],
  providers: [SortingService],
})
export class SortingModule {}
