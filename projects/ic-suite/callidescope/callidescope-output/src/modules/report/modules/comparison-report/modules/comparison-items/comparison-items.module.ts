import { Module } from "@nestjs/common";

import { ComparisonItemsService } from "./comparison-items.service";

/**
 * Provides the order and counts of what a comparison report shows.
 */
@Module({
  controllers: [],
  exports: [ComparisonItemsService],
  imports: [],
  providers: [ComparisonItemsService],
})
export class ComparisonItemsModule {}
