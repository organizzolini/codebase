import { Module } from "@nestjs/common";

import { RenderingModule } from "../../../rendering/rendering.module";

import { TextService } from "./text.service";

/**
 * Provides the text validator service.
 */
@Module({
  controllers: [],
  exports: [TextService],
  imports: [RenderingModule],
  providers: [TextService],
})
export class TextModule {}
