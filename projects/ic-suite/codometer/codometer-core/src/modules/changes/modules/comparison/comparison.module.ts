import { ConfigurationModule } from "@codometer/input";
import { Module } from "@nestjs/common";

import { ComparisonService } from "./comparison.service";

/**
 * Comparison module: reads what a `compare` run asks for.
 */
@Module({
  controllers: [],
  exports: [ComparisonService],
  imports: [ConfigurationModule],
  providers: [ComparisonService],
})
export class ComparisonModule {}
