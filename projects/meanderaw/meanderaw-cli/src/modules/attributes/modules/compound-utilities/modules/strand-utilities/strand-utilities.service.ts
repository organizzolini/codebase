import { Inject, Injectable } from "@nestjs/common";

import { BettiNumber0CountAttributeService } from "../../../path-utilities/modules/betti-number-0-count-attribute/betti-number-0-count-attribute.service";
import { FreeEndCountAttributeService } from "../../../path-utilities/modules/betti-number-0-count-attribute/free-end-count-attribute.service";
import { EndsOnBorderRulesAttributeService } from "../../../path-utilities/modules/end-utilities/ends-on-border-rules-attribute.service";
import { ReversesAtItsTightestTurnAttributeService } from "../../../path-utilities/modules/reverses-at-its-tightest-turn-attribute/reverses-at-its-tightest-turn-attribute.service";
import { TileCrossingCountAttributeService } from "../../../path-utilities/modules/tile-crossing-component-delta-count-attribute/tile-crossing-count-attribute.service";
import { DensityAttributeService } from "../../../submatrix-utilities/modules/point-utilities/modules/density-attribute/density-attribute.service";
import { DotCountAttributeService } from "../../../submatrix-utilities/modules/point-utilities/modules/density-attribute/dot-count-attribute.service";

import type { AttributeContext } from "../../../../attributes.types";

/**
 * Shared strand readings the double-chain predicate injects: how many open
 * strands the ink is, whether every point is inked with no bare dot, and
 * whether a reversing strand wraps across the tile edge.
 */
@Injectable()
export class StrandUtilitiesService {
  // 🏗 Dependency Injection

  constructor(
    @Inject(BettiNumber0CountAttributeService)
    private readonly bettiNumber0CountService: BettiNumber0CountAttributeService,
    @Inject(DensityAttributeService)
    private readonly densityService: DensityAttributeService,
    @Inject(DotCountAttributeService)
    private readonly dotCountService: DotCountAttributeService,
    @Inject(EndsOnBorderRulesAttributeService)
    private readonly endsOnBorderRulesService: EndsOnBorderRulesAttributeService,
    @Inject(FreeEndCountAttributeService)
    private readonly freeEndCountService: FreeEndCountAttributeService,
    @Inject(ReversesAtItsTightestTurnAttributeService)
    private readonly reversesAtItsTightestTurnService: ReversesAtItsTightestTurnAttributeService,
    @Inject(TileCrossingCountAttributeService)
    private readonly tileCrossingCountService: TileCrossingCountAttributeService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Whether the unit has exactly `strands` components and two free ends per component. */
  public hasStrandEnds(context: AttributeContext, strands: number): boolean {
    return (
      this.bettiNumber0CountService.compute(context) === strands &&
      this.freeEndCountService.compute(context) === 2 * strands
    );
  }

  /** Whether every point of the unit is inked and none of them is a bare dot. */
  public isFullInkWithoutDots(context: AttributeContext): boolean {
    return (
      this.densityService.compute(context) === 1 &&
      this.dotCountService.compute(context) === 0
    );
  }

  /** Whether a fully inked, dot-free strand crosses the tile edge, reverses at its tightest turn, and ends off the border rules. */
  public isWrappingReversal(context: AttributeContext): boolean {
    return (
      this.tileCrossingCountService.compute(context) > 0 &&
      this.reversesAtItsTightestTurnService.compute(context) &&
      !this.endsOnBorderRulesService.compute(context) &&
      this.isFullInkWithoutDots(context)
    );
  }
}
