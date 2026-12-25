import { Module } from "@nestjs/common";

import { GroupingSqlService } from "./grouping-sql.service";

/**
 * Compiles a grouping: the headings of its levels and the path that opens them.
 */
@Module({
  controllers: [],
  exports: [GroupingSqlService],
  imports: [],
  providers: [GroupingSqlService],
})
export class GroupingSqlModule {}
