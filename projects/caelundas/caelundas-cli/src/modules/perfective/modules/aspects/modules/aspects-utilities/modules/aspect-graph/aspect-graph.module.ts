import { Module } from "@nestjs/common";

import { AspectGraphService } from "./aspect-graph.service";

/**
 * Aspect graph module: shared helpers for aspect-edge graph queries used by compound-aspect services.
 */
@Module({
  controllers: [],
  exports: [AspectGraphService],
  imports: [],
  providers: [AspectGraphService],
})
export class AspectGraphModule {}
