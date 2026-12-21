import { Module } from "@nestjs/common";

import { FacetAssignmentModule } from "../facet-assignment/facet-assignment.module";

import { FacetTurnService } from "./facet-turn.service";

/** Owns the order in which a run writes from its facets. */
@Module({
  controllers: [],
  exports: [FacetTurnService],
  imports: [FacetAssignmentModule],
  providers: [FacetTurnService],
})
export class FacetTurnModule {}
