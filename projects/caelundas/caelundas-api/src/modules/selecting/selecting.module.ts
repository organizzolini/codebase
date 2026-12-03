import { Module } from "@nestjs/common";

import { TagsModule } from "../tags/tags.module";

import { SelectingService } from "./selecting.service";

/**
 * Selecting module: reads the isSelectable flag that decides which tags the
 * Select strip offers.
 */
@Module({
  controllers: [],
  exports: [SelectingService],
  imports: [TagsModule],
  providers: [SelectingService],
})
export class SelectingModule {}
