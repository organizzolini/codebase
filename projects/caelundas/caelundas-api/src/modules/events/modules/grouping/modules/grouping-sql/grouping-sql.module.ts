import { Module } from "@nestjs/common";

import { GroupingSqlService } from "./grouping-sql.service";

/**
 * Grouping SQL module: compiles grouping levels to relations of the group keys each event falls in.
 */
@Module({
  controllers: [],
  exports: [GroupingSqlService],
  imports: [],
  providers: [GroupingSqlService],
})
export class GroupingSqlModule {}
