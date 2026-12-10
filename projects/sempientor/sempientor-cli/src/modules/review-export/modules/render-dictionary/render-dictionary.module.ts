import { Module } from "@nestjs/common";

import { SempientorRenderDictionaryModule } from "@codebase/sempientor-core";

import { RenderDictionaryCommand } from "./render-dictionary.command";

/**
 * Registers the `render-dictionary` command over the renderer, which only
 * reads the database and needs no hosted model.
 */
@Module({
  controllers: [],
  exports: [RenderDictionaryCommand],
  imports: [SempientorRenderDictionaryModule],
  providers: [RenderDictionaryCommand],
})
export class RenderDictionaryModule {}
