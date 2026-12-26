import { Module } from "@nestjs/common";

import { CallableBreadthModule } from "../callable-breadth/callable-breadth.module";
import { GraphDepthModule } from "../graph-depth/graph-depth.module";
import { StronglyConnectedComponentsModule } from "../strongly-connected-components/strongly-connected-components.module";

import { CallableGraphService } from "./callable-graph.service";

/**
 * Provides the callable graph assembled from resolved edges.
 */
@Module({
  controllers: [],
  exports: [CallableGraphService],
  imports: [
    CallableBreadthModule,
    GraphDepthModule,
    StronglyConnectedComponentsModule,
  ],
  providers: [CallableGraphService],
})
export class CallableGraphModule {}
