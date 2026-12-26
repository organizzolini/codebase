import { Module } from "@nestjs/common";

import { RenderModule } from "../../render.module";
import { RenderEdgesModule } from "../render-edges/render-edges.module";
import { RenderEntitiesModule } from "../render-entities/render-entities.module";
import { RenderNodesModule } from "../render-nodes/render-nodes.module";
import { RenderOptionsModule } from "../render-options/render-options.module";

import { RenderCommandService } from "./render-command.service";

/**
 * Registers the RenderCommandService, which draws the edge entities and
 * words the dry run the drawing commands share.
 */
@Module({
  controllers: [],
  exports: [RenderCommandService],
  imports: [
    RenderEdgesModule,
    RenderEntitiesModule,
    RenderModule,
    RenderNodesModule,
    RenderOptionsModule,
  ],
  providers: [RenderCommandService],
})
export class RenderCommandModule {}
