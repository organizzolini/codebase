import { Module } from "@nestjs/common";

import { RenderMermaidModule } from "../../../../../render-mermaid/render-mermaid.module";
import { RenderOptionsModule } from "../../../../../render-options/render-options.module";

import { RenderTreesBatchesModule } from "./modules/render-trees-batches/render-trees-batches.module";
import { RenderTreesGraphModule } from "./modules/render-trees-graph/render-trees-graph.module";
import { RenderTreesService } from "./render-trees.service";

/**
 * Registers the RenderTreesService, which reads a `@Tree` entity's rows as a
 * graph model, for the tree render command to draw.
 */
@Module({
  controllers: [],
  exports: [RenderTreesService],
  imports: [
    RenderMermaidModule,
    RenderOptionsModule,
    RenderTreesBatchesModule,
    RenderTreesGraphModule,
  ],
  providers: [RenderTreesService],
})
export class RenderTreesModule {}
