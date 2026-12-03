import { Module } from "@nestjs/common";

import { TagsService } from "./tags.service";

/**
 * Tags module: the tag DAG read as facets, with their ranks and icons.
 */
@Module({
  controllers: [],
  exports: [TagsService],
  imports: [],
  providers: [TagsService],
})
export class TagsModule {}
