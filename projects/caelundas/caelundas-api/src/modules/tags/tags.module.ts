import { Module } from "@nestjs/common";

import { Attribute } from "@codebase/caelundas-db";
import { GraphRepositoryModule } from "@codebase/persistence";

import { FacetsModule } from "./modules/facets/facets.module";
import { NaturalOrderModule } from "./modules/natural-order/natural-order.module";
import { TagsService } from "./tags.service";

/**
 * Tags module: the tag graph read as facets, with their ranks and icons, and
 * the Facet an operation pairs with a tag.
 */
@Module({
  controllers: [],
  exports: [NaturalOrderModule, TagsService],
  imports: [
    FacetsModule,
    GraphRepositoryModule.forFeature([Attribute]),
    NaturalOrderModule,
  ],
  providers: [TagsService],
})
export class TagsModule {}
