import { Module } from "@nestjs/common";

import { FacetTurnService } from "./facet-turn.service";

/** Owns the order in which a run writes from its facets. */
@Module({
  controllers: [],
  exports: [FacetTurnService],
  imports: [],
  providers: [FacetTurnService],
})
export class FacetTurnModule {}
