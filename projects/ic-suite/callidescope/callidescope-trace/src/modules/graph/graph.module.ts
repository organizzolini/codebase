import { Module } from "@nestjs/common";

import { CallablesModule } from "../callables/callables.module";
import { DocumentationModule } from "../documentation/documentation.module";
import { EdgesModule } from "../edges/edges.module";
import { SignaturesModule } from "../signatures/signatures.module";
import { TagsModule } from "../tags/tags.module";

import { GraphDepthService } from "./graph-depth.service";
import { GraphService } from "./graph.service";
import { CallableBreadthService } from "./modules/callables/callable-breadth.service";
import { CallableDepthService } from "./modules/callables/callable-depth.service";
import { CallableGraphService } from "./modules/callables/callable-graph.service";
import { CallablePathsService } from "./modules/callables/callable-paths.service";
import { ComponentChildrenService } from "./modules/components/component-children.service";
import { ComponentGraphService } from "./modules/components/component-graph.service";
import { ComponentMeasurementService } from "./modules/components/component-measurement.service";
import { ComponentTemplatesService } from "./modules/components/component-templates.service";
import { ComponentTreeService } from "./modules/components/component-tree.service";
import { DomGraphService } from "./modules/dom/dom-graph.service";
import { DomMeasurementService } from "./modules/dom/dom-measurement.service";
import { DomTreeService } from "./modules/dom/dom-tree.service";
import { StronglyConnectedComponentsService } from "./strongly-connected-components.service";

/**
 * Provides graph assembly, cycle condensation, and depth and breadth measurement.
 */
@Module({
  controllers: [],
  exports: [
    CallableBreadthService,
    CallableDepthService,
    CallableGraphService,
    CallablePathsService,
    ComponentChildrenService,
    ComponentGraphService,
    ComponentMeasurementService,
    ComponentTemplatesService,
    ComponentTreeService,
    DomGraphService,
    DomMeasurementService,
    DomTreeService,
    GraphDepthService,
    GraphService,
    StronglyConnectedComponentsService,
  ],
  imports: [
    CallablesModule,
    DocumentationModule,
    EdgesModule,
    SignaturesModule,
    TagsModule,
  ],
  providers: [
    CallableBreadthService,
    CallableDepthService,
    CallableGraphService,
    CallablePathsService,
    ComponentChildrenService,
    ComponentGraphService,
    ComponentMeasurementService,
    ComponentTemplatesService,
    ComponentTreeService,
    DomGraphService,
    DomMeasurementService,
    DomTreeService,
    GraphDepthService,
    GraphService,
    StronglyConnectedComponentsService,
  ],
})
export class GraphModule {}
