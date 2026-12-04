import { Module } from "@nestjs/common";

import { RenderOptionsModule } from "../render-options/render-options.module";

import { RenderEntitiesService } from "./render-entities.service";

/**
 * Registers the RenderEntitiesService, which resolves a graph command's entity
 * globs, imports their entity classes, and picks the tree to draw from them.
 */
@Module({
  controllers: [],
  exports: [RenderEntitiesService],
  imports: [RenderOptionsModule],
  providers: [RenderEntitiesService],
})
export class RenderEntitiesModule {}
