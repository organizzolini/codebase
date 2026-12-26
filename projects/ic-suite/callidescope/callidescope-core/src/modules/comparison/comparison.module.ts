import { Module } from "@nestjs/common";

import { ComparisonService } from "./comparison.service";

/**
 * Comparison module: compares the call stacks of two measurements.
 */
@Module({
  controllers: [],
  exports: [ComparisonService],
  imports: [],
  providers: [ComparisonService],
})
export class ComparisonModule {}
