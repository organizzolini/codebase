import { Module } from "@nestjs/common";

import { GraphDepthModule } from "../../../graph-depth/graph-depth.module";
import { StronglyConnectedComponentsModule } from "../../../strongly-connected-components/strongly-connected-components.module";

import { ComponentGraphService } from "./component-graph.service";

/**
 * Provides the component graph context built from templates.
 */
@Module({
  controllers: [],
  exports: [ComponentGraphService],
  imports: [GraphDepthModule, StronglyConnectedComponentsModule],
  providers: [ComponentGraphService],
})
export class ComponentGraphModule {}
