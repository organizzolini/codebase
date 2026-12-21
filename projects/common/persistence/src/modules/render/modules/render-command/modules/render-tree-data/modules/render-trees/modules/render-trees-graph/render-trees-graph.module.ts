import { Module } from "@nestjs/common";

import { RenderMermaidModule } from "../../../../../../../render-mermaid/render-mermaid.module";

import { RenderTreesGraphService } from "./render-trees-graph.service";

/**
 * TODO: Document the renderTreesGraph module.
 */
@Module({
  controllers: [],
  exports: [RenderTreesGraphService],
  imports: [RenderMermaidModule],
  providers: [RenderTreesGraphService],
})
export class RenderTreesGraphModule {}
