import { Module } from "@nestjs/common";

import { BettiNumber0CountAttributeModule } from "../../../path-utilities/modules/betti-number-0-count-attribute/betti-number-0-count-attribute.module";
import { CompoundUtilitiesModule } from "../../compound-utilities.module";

import { IsClosedLoopAttributeService } from "./is-closed-loop-attribute.service";
import { IsSingleArcAttributeService } from "./is-single-arc-attribute.service";

/**
 * Provides and exports every compound structure attribute evaluator —
 * whether a repeating unit is one open arc or one closed loop — as one group
 * `AttributesModule` imports and re-exports. It imports the topology
 * group whose evaluators these predicates read, and the shared
 * `CompoundUtilitiesModule` for its junction-free reading.
 */
@Module({
  controllers: [],
  exports: [IsClosedLoopAttributeService, IsSingleArcAttributeService],
  imports: [CompoundUtilitiesModule, BettiNumber0CountAttributeModule],
  providers: [IsClosedLoopAttributeService, IsSingleArcAttributeService],
})
export class IsClosedLoopAttributeModule {}
