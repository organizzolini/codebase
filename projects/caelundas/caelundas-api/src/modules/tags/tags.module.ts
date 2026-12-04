import { Module } from "@nestjs/common";

import { Tag } from "@codebase/caelundas-db";
import { GraphRepositoryModule } from "@codebase/persistence";

import { FacetsService } from "./modules/facets/facets.service";
import { NaturalOrderService } from "./modules/natural-order/natural-order.service";
import { TagsService } from "./tags.service";

/**
 * Tags module: the tag graph read as facets, with their ranks and icons, and
 * the Facet an operation pairs with a tag.
 */
@Module({
  controllers: [],
  exports: [NaturalOrderService, TagsService],
  imports: [GraphRepositoryModule.forFeature([Tag])],
  providers: [FacetsService, NaturalOrderService, TagsService],
})
export class TagsModule {}
