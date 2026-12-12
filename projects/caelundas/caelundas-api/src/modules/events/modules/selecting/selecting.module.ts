import { Module } from "@nestjs/common";

import { TagsModule } from "../../../tags/tags.module";

import { SelectingService } from "./selecting.service";

/**
 * Selecting module: checks the columns and tags a query selects, reads the
 * isSelectable flag, and leaves the rest out of each event.
 */
@Module({
  controllers: [],
  exports: [SelectingService],
  imports: [TagsModule],
  providers: [SelectingService],
})
export class SelectingModule {}
