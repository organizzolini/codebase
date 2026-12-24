import { Inject, Injectable } from "@nestjs/common";

import { BettiNumber0CountAttributeService } from "../../../path-utilities/modules/betti-number-0-count-attribute/betti-number-0-count-attribute.service";
import { BettiNumber1CountAttributeService } from "../../../path-utilities/modules/betti-number-0-count-attribute/betti-number-1-count-attribute.service";
import { FreeEndCountAttributeService } from "../../../path-utilities/modules/betti-number-0-count-attribute/free-end-count-attribute.service";
import { InflectionCountAttributeService } from "../../../path-utilities/modules/inflection-count-attribute/inflection-count-attribute.service";
import { MaxMonotonicTurnLengthAttributeService as MaximumMonotonicTurnLengthAttributeService } from "../../../path-utilities/modules/inflection-count-attribute/max-monotonic-turn-length-attribute.service";
import { TotalTurnCountAttributeService } from "../../../path-utilities/modules/inflection-count-attribute/total-turn-count-attribute.service";
import { DotCountAttributeService } from "../../../submatrix-utilities/modules/point-utilities/modules/density-attribute/dot-count-attribute.service";
import { LongestHorizontalRunLengthAttributeService } from "../../../submatrix-utilities/modules/run-utilities/longest-horizontal-run-length-attribute.service";
import { CompoundUtilitiesService } from "../../compound-utilities.service";

import type {
  AttributeContext,
  AttributeEvaluator,
  AttributeMetadata,
} from "../../../../attributes.types";

/**
 * Whether a Code's repeating unit is a whirl — fully inked, junction-free,
 * acyclic open strands that each wind in one way for `rows` turns, reverse
 * exactly once, and wind back out for `rows` more, with no horizontal run
 * longer than `rows - 1`.
 */
@Injectable()
export class IsWhirlAttributeService implements AttributeEvaluator<boolean> {
  // 🏗 Dependency Injection

  constructor(
    @Inject(BettiNumber0CountAttributeService)
    private readonly bettiNumber0CountService: BettiNumber0CountAttributeService,
    @Inject(BettiNumber1CountAttributeService)
    private readonly bettiNumber1CountService: BettiNumber1CountAttributeService,
    @Inject(CompoundUtilitiesService)
    private readonly compoundUtilitiesService: CompoundUtilitiesService,
    @Inject(DotCountAttributeService)
    private readonly dotCountService: DotCountAttributeService,
    @Inject(FreeEndCountAttributeService)
    private readonly freeEndCountService: FreeEndCountAttributeService,
    @Inject(InflectionCountAttributeService)
    private readonly inflectionCountService: InflectionCountAttributeService,
    @Inject(LongestHorizontalRunLengthAttributeService)
    private readonly longestHorizontalRunLengthService: LongestHorizontalRunLengthAttributeService,
    @Inject(MaximumMonotonicTurnLengthAttributeService)
    private readonly maximumMonotonicTurnLengthService: MaximumMonotonicTurnLengthAttributeService,
    @Inject(TotalTurnCountAttributeService)
    private readonly totalTurnCountService: TotalTurnCountAttributeService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  /** Names and explains `isWhirl` for catalogs and inspectors. */
  public readonly metadata: AttributeMetadata<boolean> = {
    category: "compound",
    description:
      "Whether the unit is dot-free, junction-free, acyclic open strands, at least three rows deep, whose longest run of same-handed turns equals rows, that turn 2 rows times and change hand once per strand, with a longest horizontal run of rows - 1.",
    formula: String.raw`n_{\text{fork}} = n_{\text{cross}} = n_{\text{dot}} = 0 \wedge \beta_1 = 0 \wedge \left|V_1\right| = 2\beta_0 \wedge \mu = r \geq 3 \wedge \tau = 2r\beta_0 \wedge n_{\text{inflection}} = \beta_0 \wedge \ell_h = r - 1`,
    key: "isWhirl",
    name: "Is Whirl",
    valueType: "boolean",
  };

  // 🔏 Private Methods

  /** Whether the ink is dot-free, junction-free, acyclic strands with two free ends each. */
  private isOpenStrandSet(context: AttributeContext): boolean {
    return (
      this.compoundUtilitiesService.isJunctionFree(context) &&
      this.dotCountService.compute(context) === 0 &&
      this.bettiNumber1CountService.compute(context) === 0 &&
      this.freeEndCountService.compute(context) ===
        2 * this.bettiNumber0CountService.compute(context)
    );
  }

  // 🌎 Public Methods

  /** Checks every strand winds in and back out once per row, reversing once. */
  public compute(context: AttributeContext): boolean {
    const { rows } = context;
    const strands = this.bettiNumber0CountService.compute(context);

    return (
      rows >= 3 &&
      this.isOpenStrandSet(context) &&
      this.maximumMonotonicTurnLengthService.compute(context) === rows &&
      this.totalTurnCountService.compute(context) === 2 * rows * strands &&
      this.inflectionCountService.compute(context) === strands &&
      this.longestHorizontalRunLengthService.compute(context) === rows - 1
    );
  }
}
