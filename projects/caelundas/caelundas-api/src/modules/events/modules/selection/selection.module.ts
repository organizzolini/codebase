import { Module } from "@nestjs/common";

import { TagsModule } from "../../../tags/tags.module";

import { SelectionService } from "./selection.service";

/**
 * Selection module: checks the columns and tags a query selects, reads the
 * isSelectable flag, and leaves the rest out of each event.
 */
@Module({
  controllers: [],
  exports: [SelectionService],
  imports: [TagsModule],
  providers: [SelectionService],
})
export class SelectionModule {}
