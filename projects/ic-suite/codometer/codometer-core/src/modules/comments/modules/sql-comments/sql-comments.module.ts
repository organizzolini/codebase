import { Module } from "@nestjs/common";

import { BlockCommentsModule } from "../block-comments/block-comments.module";

import { SqlCommentsService } from "./sql-comments.service";

/** SQL comments module: reads the SQL comments of a file. */
@Module({
  controllers: [],
  exports: [SqlCommentsService],
  imports: [BlockCommentsModule],
  providers: [SqlCommentsService],
})
export class SqlCommentsModule {}
