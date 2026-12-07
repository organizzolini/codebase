import { Module } from "@nestjs/common";

import { RenderEdgesCyclesModule } from "../render-edges-cycles/render-edges-cycles.module";

import { RenderEdgesLinksService } from "./render-edges-links.service";

/**
 * TODO: Document the renderEdgesLinks module.
 */
@Module({
  controllers: [],
  exports: [RenderEdgesLinksService],
  imports: [RenderEdgesCyclesModule],
  providers: [RenderEdgesLinksService],
})
export class RenderEdgesLinksModule {}
