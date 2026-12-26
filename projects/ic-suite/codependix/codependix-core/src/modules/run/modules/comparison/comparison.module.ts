import { Module } from "@nestjs/common";

import { ComparisonService } from "./comparison.service";

/**
 * Comparison module: what two measurements differ in.
 */
@Module({
  controllers: [],
  exports: [ComparisonService],
  imports: [],
  providers: [ComparisonService],
})
export class ComparisonModule {}
