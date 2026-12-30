import { Module } from "@nestjs/common";

import { AttributesModule } from "../../../attributes/attributes.module";

import { GroupingService } from "./grouping.service";

/**
 * Grouping module: validates the grouping a query was given, enforces
 * isGroupable, and names and ranks the groups the shared builder gives.
 */
@Module({
  controllers: [],
  exports: [GroupingService],
  imports: [AttributesModule],
  providers: [GroupingService],
})
export class GroupingModule {}
