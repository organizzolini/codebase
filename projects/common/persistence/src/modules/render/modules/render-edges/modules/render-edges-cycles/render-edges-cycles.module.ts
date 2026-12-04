import { Module } from "@nestjs/common";

import { RenderEdgesCyclesService } from "./render-edges-cycles.service";

/**
 * TODO: Document the renderEdgesCycles module.
 */
@Module({
  controllers: [],
  exports: [RenderEdgesCyclesService],
  imports: [],
  providers: [RenderEdgesCyclesService],
})
export class RenderEdgesCyclesModule {}
