import { Module } from "@nestjs/common";

import { GraphService } from "./graph.service";
import { CallableBreadthModule } from "./modules/callable-breadth/callable-breadth.module";
import { CallableDepthModule } from "./modules/callable-depth/callable-depth.module";
import { CallableGraphModule } from "./modules/callable-graph/callable-graph.module";
import { ComponentChildrenModule } from "./modules/component-children/component-children.module";
import { ComponentGraphModule } from "./modules/component-graph/component-graph.module";
import { ComponentMeasurementModule } from "./modules/component-measurement/component-measurement.module";
import { ComponentTemplatesModule } from "./modules/component-templates/component-templates.module";
import { DomGraphModule } from "./modules/dom-graph/dom-graph.module";
import { DomMeasurementModule } from "./modules/dom-measurement/dom-measurement.module";
import { EdgesModule } from "./modules/edges/edges.module";
import { GraphDepthModule } from "./modules/graph-depth/graph-depth.module";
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
    ComponentChildrenModule,
    ComponentGraphModule,
    ComponentMeasurementModule,
    ComponentTemplatesModule,
    DomGraphModule,
    DomMeasurementModule,
    GraphDepthModule,
    GraphService,
    StronglyConnectedComponentsModule,
  ],
  imports: [
    CallableBreadthModule,
    CallableDepthModule,
    CallableGraphModule,
    ComponentChildrenModule,
    ComponentGraphModule,
    ComponentMeasurementModule,
    ComponentTemplatesModule,
    DomGraphModule,
    DomMeasurementModule,
    EdgesModule,
    GraphDepthModule,
    StronglyConnectedComponentsModule,
  ],
  providers: [GraphService],
})
export class GraphModule {}
