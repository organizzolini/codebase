import { Module } from "@nestjs/common";

import { ComparisonLayoutService } from "./comparison-layout.service";

/**
 * Comparison layout module: fits a comparison's rows into markdown.
 */
@Module({
  controllers: [],
  exports: [ComparisonLayoutService],
  imports: [],
  providers: [ComparisonLayoutService],
})
export class ComparisonLayoutModule {}
