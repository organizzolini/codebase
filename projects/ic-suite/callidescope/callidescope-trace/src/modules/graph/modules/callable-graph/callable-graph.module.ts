import { Module } from "@nestjs/common";

import { GraphDepthModule } from "../graph-depth/graph-depth.module";
import { StronglyConnectedComponentsModule } from "../strongly-connected-components/strongly-connected-components.module";

import { CallableGraphService } from "./callable-graph.service";
import { CallableBreadthModule } from "./modules/callable-breadth/callable-breadth.module";

/**
 * Provides the callable graph assembled from resolved edges.
 */
@Module({
  controllers: [],
  exports: [CallableBreadthModule, CallableGraphService],
  imports: [
    CallableBreadthModule,
    GraphDepthModule,
    StronglyConnectedComponentsModule,
  ],
  providers: [CallableGraphService],
})
export class CallableGraphModule {}
