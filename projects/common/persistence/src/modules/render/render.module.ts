import { Module } from "@nestjs/common";

import { RenderMermaidModule } from "./modules/render-mermaid/render-mermaid.module";
import { RenderOptionsModule } from "./modules/render-options/render-options.module";
import { RenderService } from "./render.service";

/**
 * Registers the RenderService, which connects, reads, and draws a graph
 * for the render commands, over the Mermaid renderer.
 */
@Module({
  controllers: [],
  exports: [RenderService],
  imports: [RenderMermaidModule, RenderOptionsModule],
  providers: [RenderService],
})
export class RenderModule {}
