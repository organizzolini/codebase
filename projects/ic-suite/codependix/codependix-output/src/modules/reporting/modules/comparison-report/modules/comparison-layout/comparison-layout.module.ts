import { Module } from "@nestjs/common";

import { ComparisonLayoutService } from "./comparison-layout.service";

/**
 * Comparison layout module: puts a comparison's rows on the page.
 */
@Module({
  controllers: [],
  exports: [ComparisonLayoutService],
  imports: [],
  providers: [ComparisonLayoutService],
})
export class ComparisonLayoutModule {}
