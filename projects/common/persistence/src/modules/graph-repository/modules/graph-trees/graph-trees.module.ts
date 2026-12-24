import { Module } from "@nestjs/common";

import { GraphWalksModule } from "../graph-walks/graph-walks.module";

import { GraphTreesService } from "./graph-trees.service";

/**
 * Provides `GraphTreesService`, which nests a graph's nodes into trees.
 */
@Module({
  controllers: [],
  exports: [GraphTreesService],
  imports: [GraphWalksModule],
  providers: [GraphTreesService],
})
export class GraphTreesModule {}
