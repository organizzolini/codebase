import { Module } from "@nestjs/common";

import { MetricsResolver } from "./metrics.resolver";
import { MeasuresModule } from "./modules/measures/measures.module";

/**
 * Metrics module: serves the metric catalog and provides measures.
 */
@Module({
  controllers: [],
  exports: [MeasuresModule],
  imports: [MeasuresModule],
  providers: [MetricsResolver],
})
export class MetricsModule {}
