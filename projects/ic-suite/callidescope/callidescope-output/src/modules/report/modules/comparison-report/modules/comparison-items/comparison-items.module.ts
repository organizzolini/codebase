import { Module } from "@nestjs/common";

import { ComparisonItemsService } from "./comparison-items.service";

/**
 * TODO: Document the comparisonItems module.
 */
@Module({
  controllers: [],
  exports: [ComparisonItemsService],
  imports: [],
  providers: [ComparisonItemsService],
})
export class ComparisonItemsModule {}
