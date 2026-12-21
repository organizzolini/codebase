import { Module } from "@nestjs/common";

import { RenderOptionsModule } from "../../../../../../../render-options/render-options.module";
import { RenderTreesGraphModule } from "../render-trees-graph/render-trees-graph.module";

import { RenderTreesBatchesService } from "./render-trees-batches.service";

/**
 * TODO: Document the renderTreesBatches module.
 */
@Module({
  controllers: [],
  exports: [RenderTreesBatchesService],
  imports: [RenderOptionsModule, RenderTreesGraphModule],
  providers: [RenderTreesBatchesService],
})
export class RenderTreesBatchesModule {}
