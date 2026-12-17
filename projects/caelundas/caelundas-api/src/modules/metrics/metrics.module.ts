import { Module } from "@nestjs/common";

import { MetricsResolver } from "./metrics.resolver";
import { MeasuresModule } from "./modules/measures/measures.module";
import { MetricsReadModule } from "./modules/metrics-read/metrics-read.module";

/**
 * Metrics module: serves the `metrics` and `metricCatalog` queries,
 * re-exporting `MetricsReadModule`.
 */
@Module({
  controllers: [],
  exports: [MetricsReadModule],
  imports: [MeasuresModule, MetricsReadModule],
  providers: [MetricsResolver],
})
export class MetricsModule {}
