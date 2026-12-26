import { Module } from "@nestjs/common";

import { GraphDepthService } from "./graph-depth.service";

/**
 * Provides the depth measurement of a condensed graph.
 */
@Module({
  controllers: [],
  exports: [GraphDepthService],
  imports: [],
  providers: [GraphDepthService],
})
export class GraphDepthModule {}
