import { Module } from "@nestjs/common";

import { TagsModule } from "../../../tags/tags.module";

import { FilterableService } from "./filterable.service";

/**
 * Filterable module: drops the tags the Filter menu leaves out of a filter, and offers the rest as facets.
 */
@Module({
  controllers: [],
  exports: [FilterableService],
  imports: [TagsModule],
  providers: [FilterableService],
})
export class FilterableModule {}
