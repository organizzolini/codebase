import { Module } from "@nestjs/common";

import { MetricsTreeService } from "./metrics-tree.service";

/**
 * Metrics tree module: builds the tree of metric values over the groups of a grouping, with the whole set at its root.
 */
@Module({
  controllers: [],
  exports: [MetricsTreeService],
  imports: [],
  providers: [MetricsTreeService],
})
export class MetricsTreeModule {}
