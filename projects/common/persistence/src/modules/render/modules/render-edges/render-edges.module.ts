import { Module } from "@nestjs/common";

import { RenderMermaidModule } from "../render-mermaid/render-mermaid.module";
import { RenderOptionsModule } from "../render-options/render-options.module";

import { RenderEdgesLinksModule } from "./modules/render-edges-links/render-edges-links.module";
import { RenderEdgesService } from "./render-edges.service";

/**
 * Registers the RenderEdgesService, which reads a `@DirectedAcyclicGraph` entity's edges as a
 * graph model, paged and capped, for the render commands to draw.
 */
@Module({
  controllers: [],
  exports: [RenderEdgesService],
  imports: [RenderEdgesLinksModule, RenderMermaidModule, RenderOptionsModule],
  providers: [RenderEdgesService],
})
export class RenderEdgesModule {}
