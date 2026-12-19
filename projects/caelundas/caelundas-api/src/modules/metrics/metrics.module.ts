import { Module } from "@nestjs/common";

import { MetricsResolver } from "./metrics.resolver";
import { MeasuresModule } from "./modules/measures/measures.module";
import { MetricsRowsModule } from "./modules/metrics-rows/metrics-rows.module";

/**
 * Metrics module: serves the metric catalog and provides measures and row helpers.
 */
@Module({
  controllers: [],
  exports: [MeasuresModule, MetricsRowsModule],
  imports: [MeasuresModule, MetricsRowsModule],
  providers: [MetricsResolver],
})
export class MetricsModule {}
