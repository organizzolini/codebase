import { Module } from "@nestjs/common";

import { TagsService } from "./tags.service";

/**
 * Tags module: the tag DAG read as facets, with their ranks and icons, and
 * the Facet an operation pairs with a tag.
 */
@Module({
  controllers: [],
  exports: [TagsService],
  imports: [],
  providers: [TagsService],
})
export class TagsModule {}
