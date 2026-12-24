import { Inject, Injectable } from "@nestjs/common";

import { BettiNumber0CountAttributeService } from "../../../path-utilities/modules/betti-number-0-count-attribute/betti-number-0-count-attribute.service";
import { InflectionCountAttributeService } from "../../../path-utilities/modules/inflection-count-attribute/inflection-count-attribute.service";
import { MaxMonotonicTurnLengthAttributeService as MaximumMonotonicTurnLengthAttributeService } from "../../../path-utilities/modules/inflection-count-attribute/max-monotonic-turn-length-attribute.service";
import { TightestTurnCountAttributeService } from "../../../path-utilities/modules/reverses-at-its-tightest-turn-attribute/tightest-turn-count-attribute.service";

import type {
  AttributeContext,
  AttributeEvaluator,
  AttributeMetadata,
} from "../../../../attributes.types";

/**
 * Whether a Code's repeating unit is boxes — ink that winds one way at
 * least six turns further than it ever changes hand, with exactly one
 * hairpin per component.
 */
@Injectable()
export class IsBoxesAttributeService implements AttributeEvaluator<boolean> {
  // 🏗 Dependency Injection

  constructor(
    @Inject(BettiNumber0CountAttributeService)
    private readonly bettiNumber0CountService: BettiNumber0CountAttributeService,
    @Inject(InflectionCountAttributeService)
    private readonly inflectionCountService: InflectionCountAttributeService,
    @Inject(MaximumMonotonicTurnLengthAttributeService)
    private readonly maximumMonotonicTurnLengthService: MaximumMonotonicTurnLengthAttributeService,
    @Inject(TightestTurnCountAttributeService)
    private readonly tightestTurnCountService: TightestTurnCountAttributeService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  /** Names and explains `isBoxes` for catalogs and inspectors. */
  public readonly metadata: AttributeMetadata<boolean> = {
    category: "compound",
    description:
      "Whether the longest run of same-handed turns exceeds the inflection count by at least six and the hairpin count equals the component count.",
    formula: String.raw`\mu - n_{\text{inflection}} \geq 6 \wedge n_{\text{hairpin}} = \beta_0`,
    key: "isBoxes",
    name: "Is Boxes",
    valueType: "boolean",
  };

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Checks the unit winds far more than it inflects, one hairpin per component. */
  public compute(context: AttributeContext): boolean {
    return (
      this.maximumMonotonicTurnLengthService.compute(context) -
        this.inflectionCountService.compute(context) >=
        6 &&
      this.tightestTurnCountService.compute(context) ===
        this.bettiNumber0CountService.compute(context)
    );
  }
}
