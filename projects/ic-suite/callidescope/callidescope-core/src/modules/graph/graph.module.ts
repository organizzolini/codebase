import { Module } from "@nestjs/common";

import { GraphService } from "./graph.service";
import { CallableBreadthModule } from "./modules/callable-breadth/callable-breadth.module";
import { CallableDepthModule } from "./modules/callable-depth/callable-depth.module";
import { CallableGraphModule } from "./modules/callable-graph/callable-graph.module";
import { ComponentTemplatesModule } from "./modules/component-templates/component-templates.module";
import { EdgesModule } from "./modules/edges/edges.module";
import { GraphDepthModule } from "./modules/graph-depth/graph-depth.module";
import { ReactGraphModule } from "./modules/react-graph/react-graph.module";
import { StronglyConnectedComponentsModule } from "./modules/strongly-connected-components/strongly-connected-components.module";

/**
 * Provides graph assembly, cycle condensation, and depth and breadth measurement.
 */
@Module({
  controllers: [],
  exports: [
    CallableBreadthModule,
    CallableDepthModule,
    CallableGraphModule,
    ComponentTemplatesModule,
    GraphDepthModule,
    GraphService,
    ReactGraphModule,
    StronglyConnectedComponentsModule,
  ],
  imports: [
    CallableBreadthModule,
    CallableDepthModule,
    CallableGraphModule,
    ComponentTemplatesModule,
    EdgesModule,
    GraphDepthModule,
    ReactGraphModule,
    StronglyConnectedComponentsModule,
  ],
  providers: [GraphService],
})
export class GraphModule {}
