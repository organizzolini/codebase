import { Module } from "@nestjs/common";

import { ComparisonService } from "./comparison.service";

/**
 * Joins two codometer reports, wherever they came from.
 */
@Module({
  controllers: [],
  exports: [ComparisonService],
  imports: [],
  providers: [ComparisonService],
})
export class ComparisonModule {}
