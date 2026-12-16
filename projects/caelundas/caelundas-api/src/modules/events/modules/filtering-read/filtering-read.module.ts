import { Module } from "@nestjs/common";

import { FilteringModule } from "../../../filtering/filtering.module";
import { FilterableModule } from "../../../filtering/modules/filterable/filterable.module";

import { FilteringReadService } from "./filtering-read.service";

/**
 * Filtering read module: reads the filter a query was given and the days its date rule names.
 */
@Module({
  controllers: [],
  exports: [FilteringReadService],
  imports: [FilterableModule, FilteringModule],
  providers: [FilteringReadService],
})
export class FilteringReadModule {}
