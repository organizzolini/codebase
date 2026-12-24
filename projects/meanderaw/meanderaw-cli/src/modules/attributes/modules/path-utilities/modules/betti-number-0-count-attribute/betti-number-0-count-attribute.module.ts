import { Module } from "@nestjs/common";

import { ConnectivityModule } from "../connectivity/connectivity.module";

import { BettiNumber0CountAttributeService } from "./betti-number-0-count-attribute.service";
import { BettiNumber1CountAttributeService } from "./betti-number-1-count-attribute.service";
import { FreeEndCountAttributeService } from "./free-end-count-attribute.service";

/**
 * Provides and exports every topological path attribute evaluator — the
 * two Betti numbers and the free-end count — as one group
 * `AttributesModule` imports and re-exports. It imports
 * `ConnectivityModule` for the one shared `ConnectivityService` rather than
 * providing its own.
 */
@Module({
  controllers: [],
  exports: [
    BettiNumber0CountAttributeService,
    BettiNumber1CountAttributeService,
    FreeEndCountAttributeService,
  ],
  imports: [ConnectivityModule],
  providers: [
    BettiNumber0CountAttributeService,
    BettiNumber1CountAttributeService,
    FreeEndCountAttributeService,
  ],
})
export class BettiNumber0CountAttributeModule {}
