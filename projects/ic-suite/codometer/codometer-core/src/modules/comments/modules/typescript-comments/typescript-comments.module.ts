import { Module } from "@nestjs/common";

import { TypescriptCommentsService } from "./typescript-comments.service";

/** TypeScript comments module: reads the TypeScript comments of a file. */
@Module({
  controllers: [],
  exports: [TypescriptCommentsService],
  imports: [],
  providers: [TypescriptCommentsService],
})
export class TypescriptCommentsModule {}
