import { Module } from "@nestjs/common";

import { Tag } from "@codebase/caelundas-db";
import { GraphRepositoryModule } from "@codebase/persistence";

import { TagsService } from "./tags.service";

/**
 * Tags module: the tag graph read as facets, with their ranks and icons, and
 * the Facet an operation pairs with a tag.
 */
@Module({
  controllers: [],
  exports: [TagsService],
  imports: [GraphRepositoryModule.forFeature([Tag])],
  providers: [TagsService],
})
export class TagsModule {}
