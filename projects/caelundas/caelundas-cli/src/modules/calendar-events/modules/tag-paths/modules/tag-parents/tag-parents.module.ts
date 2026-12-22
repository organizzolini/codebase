import { Module } from "@nestjs/common";

import { TagMapModule } from "../tag-map/tag-map.module";

import { TagParentsService } from "./tag-parents.service";

/**
 * Names the other parents of tags under several. Exports {@link TagParentsService}.
 */
@Module({
  controllers: [],
  exports: [TagParentsService],
  imports: [TagMapModule],
  providers: [TagParentsService],
})
export class TagParentsModule {}
