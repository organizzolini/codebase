import { Module } from "@nestjs/common";

import { CssCommentsService } from "./css-comments.service";

/** CSS comments module: reads the CSS comments of a file. */
@Module({
  controllers: [],
  exports: [CssCommentsService],
  imports: [],
  providers: [CssCommentsService],
})
export class CssCommentsModule {}
