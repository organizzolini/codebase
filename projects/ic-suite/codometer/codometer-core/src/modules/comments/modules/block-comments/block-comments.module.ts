import { Module } from "@nestjs/common";

import { BlockCommentsService } from "./block-comments.service";

/** Block comments module: reads block and line comments from one file. */
@Module({
  controllers: [],
  exports: [BlockCommentsService],
  imports: [],
  providers: [BlockCommentsService],
})
export class BlockCommentsModule {}
