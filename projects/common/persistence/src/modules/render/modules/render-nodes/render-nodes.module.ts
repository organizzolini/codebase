import { Module } from "@nestjs/common";

import { RenderOptionsModule } from "../render-options/render-options.module";

import { RenderNodesService } from "./render-nodes.service";

/**
 * Registers the RenderNodesService, which reads the labels a drawn graph's
 * nodes and neighborhoods carry, for the edge reader to apply.
 */
@Module({
  controllers: [],
  exports: [RenderNodesService],
  imports: [RenderOptionsModule],
  providers: [RenderNodesService],
})
export class RenderNodesModule {}
