import { Module } from "@nestjs/common";

import { AttributesModule } from "../../../attributes/attributes.module";

import { GroupingService } from "./grouping.service";
import { GroupingSqlModule } from "./modules/grouping-sql/grouping-sql.module";

/**
 * Grouping module: validates the grouping a query was given, enforces
 * isGroupable, and names and ranks the groups the grouping SQL gives.
 */
@Module({
  controllers: [],
  exports: [GroupingService, GroupingSqlModule],
  imports: [GroupingSqlModule, AttributesModule],
  providers: [GroupingService],
})
export class GroupingModule {}
