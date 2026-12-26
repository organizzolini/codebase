import { Module } from "@nestjs/common";

import { StronglyConnectedComponentsModule } from "../../../strongly-connected-components/strongly-connected-components.module";

import { DomGraphService } from "./dom-graph.service";

/**
 * Provides the DOM graph context built from templates.
 */
@Module({
  controllers: [],
  exports: [DomGraphService],
  imports: [StronglyConnectedComponentsModule],
  providers: [DomGraphService],
})
export class DomGraphModule {}
