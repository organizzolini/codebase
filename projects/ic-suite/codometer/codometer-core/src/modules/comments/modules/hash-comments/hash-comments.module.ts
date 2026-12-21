import { Module } from "@nestjs/common";

import { HashCommentsService } from "./hash-comments.service";

/** `#` comments module: reads the `#` comments of a file. */
@Module({
  controllers: [],
  exports: [HashCommentsService],
  imports: [],
  providers: [HashCommentsService],
})
export class HashCommentsModule {}
