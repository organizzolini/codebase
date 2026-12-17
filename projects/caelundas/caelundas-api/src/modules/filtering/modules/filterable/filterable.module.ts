import { Module } from "@nestjs/common";

import { NaturalOrderModule } from "../../../tags/modules/natural-order/natural-order.module";
import { TagsModule } from "../../../tags/tags.module";

import { FilterableService } from "./filterable.service";

/**
 * Filterable module: drops the tags the Filter menu leaves out of a filter, and offers the rest as facets.
 */
@Module({
  controllers: [],
  exports: [FilterableService],
  imports: [NaturalOrderModule, TagsModule],
  providers: [FilterableService],
})
export class FilterableModule {}
