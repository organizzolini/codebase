import { Module } from "@nestjs/common";

import { SqlCommentsService } from "./sql-comments.service";

/** SQL comments module: reads the SQL comments of a file. */
@Module({
  controllers: [],
  exports: [SqlCommentsService],
  imports: [],
  providers: [SqlCommentsService],
})
export class SqlCommentsModule {}
