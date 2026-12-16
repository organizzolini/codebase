import { Module } from "@nestjs/common";

import { TypescriptCommentsService } from "./typescript-comments.service";

/**
 * Checks that a file carries the comments its template requires, in order.
 */
@Module({
  controllers: [],
  exports: [TypescriptCommentsService],
  imports: [],
  providers: [TypescriptCommentsService],
})
export class TypescriptCommentsModule {}
