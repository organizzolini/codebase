import { Module } from "@nestjs/common";

import { FacetsService } from "./facets.service";

/**
 * Facets module: shapes tag rows into the facets and facet values the API offers.
 */
@Module({
  controllers: [],
  exports: [FacetsService],
  imports: [],
  providers: [FacetsService],
})
export class FacetsModule {}
