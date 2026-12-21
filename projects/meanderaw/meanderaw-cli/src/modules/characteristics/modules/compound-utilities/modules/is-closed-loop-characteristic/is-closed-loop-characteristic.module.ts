import { Module } from "@nestjs/common";

import { BettiNumber0CountCharacteristicModule } from "../../../path-utilities/modules/betti-number-0-count-characteristic/betti-number-0-count-characteristic.module";
import { CompoundUtilitiesModule } from "../../compound-utilities.module";

import { IsClosedLoopCharacteristicService } from "./is-closed-loop-characteristic.service";
import { IsSingleArcCharacteristicService } from "./is-single-arc-characteristic.service";

/**
 * Provides and exports every compound structure characteristic evaluator —
 * whether a repeating unit is one open arc or one closed loop — as one group
 * `CharacteristicsModule` imports and re-exports. It imports the topology
 * group whose evaluators these predicates read, and the shared
 * `CompoundUtilitiesModule` for its junction-free reading.
 */
@Module({
  controllers: [],
  exports: [
    IsClosedLoopCharacteristicService,
    IsSingleArcCharacteristicService,
  ],
  imports: [CompoundUtilitiesModule, BettiNumber0CountCharacteristicModule],
  providers: [
    IsClosedLoopCharacteristicService,
    IsSingleArcCharacteristicService,
  ],
})
export class IsClosedLoopCharacteristicModule {}
