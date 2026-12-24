import { Inject, Injectable } from "@nestjs/common";

import { MaxMonotonicTurnLengthAttributeService as MaximumMonotonicTurnLengthAttributeService } from "../../../path-utilities/modules/inflection-count-attribute/max-monotonic-turn-length-attribute.service";
import { TightestTurnCountAttributeService } from "../../../path-utilities/modules/reverses-at-its-tightest-turn-attribute/tightest-turn-count-attribute.service";
import { TileCrossingComponentDeltaCountAttributeService } from "../../../path-utilities/modules/tile-crossing-component-delta-count-attribute/tile-crossing-component-delta-count-attribute.service";

import type {
  AttributeContext,
  AttributeEvaluator,
  AttributeMetadata,
} from "../../../../attributes.types";

/**
 * Whether a Code's repeating unit is a chain — links whose ink winds one
 * way at least four turns further than its hairpins, which the tile edge
 * joins into exactly one fewer component than the tile alone holds.
 */
@Injectable()
export class IsChainAttributeService implements AttributeEvaluator<boolean> {
  // 🏗 Dependency Injection

  constructor(
    @Inject(MaximumMonotonicTurnLengthAttributeService)
    private readonly maximumMonotonicTurnLengthService: MaximumMonotonicTurnLengthAttributeService,
    @Inject(TightestTurnCountAttributeService)
    private readonly tightestTurnCountService: TightestTurnCountAttributeService,
    @Inject(TileCrossingComponentDeltaCountAttributeService)
    private readonly tileCrossingComponentDeltaCountService: TileCrossingComponentDeltaCountAttributeService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  /** Names and explains `isChain` for catalogs and inspectors. */
  public readonly metadata: AttributeMetadata<boolean> = {
    category: "compound",
    description:
      "Whether the longest run of same-handed turns exceeds the hairpin count by at least four and the tile boundary merges exactly one component.",
    formula: String.raw`\mu - n_{\text{hairpin}} \geq 4 \wedge \Delta b_0 = 1`,
    key: "isChain",
    name: "Is Chain",
    valueType: "boolean",
  };

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Checks the unit winds past its hairpins and links across the tile edge. */
  public compute(context: AttributeContext): boolean {
    return (
      this.maximumMonotonicTurnLengthService.compute(context) -
        this.tightestTurnCountService.compute(context) >=
        4 && this.tileCrossingComponentDeltaCountService.compute(context) === 1
    );
  }
}
