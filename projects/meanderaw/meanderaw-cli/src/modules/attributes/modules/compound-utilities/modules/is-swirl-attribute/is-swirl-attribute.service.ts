import { Inject, Injectable } from "@nestjs/common";

import { BettiNumber1CountAttributeService } from "../../../path-utilities/modules/betti-number-0-count-attribute/betti-number-1-count-attribute.service";
import { FreeEndCountAttributeService } from "../../../path-utilities/modules/betti-number-0-count-attribute/free-end-count-attribute.service";
import { MaxMonotonicTurnLengthAttributeService as MaximumMonotonicTurnLengthAttributeService } from "../../../path-utilities/modules/inflection-count-attribute/max-monotonic-turn-length-attribute.service";
import { TightestTurnCountAttributeService } from "../../../path-utilities/modules/reverses-at-its-tightest-turn-attribute/tightest-turn-count-attribute.service";
import { CompoundUtilitiesService } from "../../compound-utilities.service";

import type {
  AttributeContext,
  AttributeEvaluator,
  AttributeMetadata,
} from "../../../../attributes.types";

/**
 * Whether a Code's repeating unit is a swirl — junction-free, acyclic
 * strands that wind one way for `2 rows - 2` turns, the deepest spiral a
 * band of that depth holds, with one hairpin per free end.
 */
@Injectable()
export class IsSwirlAttributeService implements AttributeEvaluator<boolean> {
  // 🏗 Dependency Injection

  constructor(
    @Inject(BettiNumber1CountAttributeService)
    private readonly bettiNumber1CountService: BettiNumber1CountAttributeService,
    @Inject(CompoundUtilitiesService)
    private readonly compoundUtilitiesService: CompoundUtilitiesService,
    @Inject(FreeEndCountAttributeService)
    private readonly freeEndCountService: FreeEndCountAttributeService,
    @Inject(MaximumMonotonicTurnLengthAttributeService)
    private readonly maximumMonotonicTurnLengthService: MaximumMonotonicTurnLengthAttributeService,
    @Inject(TightestTurnCountAttributeService)
    private readonly tightestTurnCountService: TightestTurnCountAttributeService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  /** Names and explains `isSwirl` for catalogs and inspectors. */
  public readonly metadata: AttributeMetadata<boolean> = {
    category: "compound",
    description:
      "Whether the unit is junction-free and acyclic, its longest run of same-handed turns is 2 rows - 2 and at least four, and its hairpin count equals its free-end count.",
    formula: String.raw`n_{\text{fork}} = n_{\text{cross}} = 0 \wedge \beta_1 = 0 \wedge \mu = 2r - 2 \geq 4 \wedge n_{\text{hairpin}} = \left|V_1\right|`,
    key: "isSwirl",
    name: "Is Swirl",
    valueType: "boolean",
  };

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Checks the unit winds one way for two turns per row, less two. */
  public compute(context: AttributeContext): boolean {
    const winding = this.maximumMonotonicTurnLengthService.compute(context);

    return (
      this.compoundUtilitiesService.isJunctionFree(context) &&
      this.bettiNumber1CountService.compute(context) === 0 &&
      winding >= 4 &&
      winding === 2 * context.rows - 2 &&
      this.tightestTurnCountService.compute(context) ===
        this.freeEndCountService.compute(context)
    );
  }
}
