import { RenderingModule } from "@conformetry/configuration";
import { Module } from "@nestjs/common";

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
