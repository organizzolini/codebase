import { Module } from "@nestjs/common";

import { GraphWalksService } from "./graph-walks.service";

/**
 * Provides `GraphWalksService`, which queries the nodes a walk reaches.
 */
@Module({
  controllers: [],
  exports: [GraphWalksService],
  imports: [],
  providers: [GraphWalksService],
})
export class GraphWalksModule {}
