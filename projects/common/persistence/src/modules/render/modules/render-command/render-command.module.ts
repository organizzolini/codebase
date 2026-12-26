import { Module } from "@nestjs/common";

import { RenderEntitiesModule } from "../render-entities/render-entities.module";
import { RenderOptionsModule } from "../render-options/render-options.module";

import { RenderCommandService } from "./render-command.service";

/**
 * Registers the RenderCommandService, which words the dry run the drawing
 * commands share.
 */
@Module({
  controllers: [],
  exports: [RenderCommandService],
  imports: [RenderEntitiesModule, RenderOptionsModule],
  providers: [RenderCommandService],
})
export class RenderCommandModule {}
