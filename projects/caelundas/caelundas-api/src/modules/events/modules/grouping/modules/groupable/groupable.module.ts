import { Module } from "@nestjs/common";

import { TagsModule } from "../../../tags/tags.module";

import { GroupableService } from "./groupable.service";

/**
 * Groupable module: drops the tags the Group menu leaves out of a grouping, and offers the rest as facets.
 */
@Module({
  controllers: [],
  exports: [GroupableService],
  imports: [TagsModule],
  providers: [GroupableService],
})
export class GroupableModule {}
