import { Inject, Injectable } from "@nestjs/common";

import { BettiNumber1CountAttributeService } from "../../../../../path-utilities/modules/betti-number-0-count-attribute/betti-number-1-count-attribute.service";
import { FreeEndCountAttributeService } from "../../../../../path-utilities/modules/betti-number-0-count-attribute/free-end-count-attribute.service";
import { CrossCountAttributeService } from "../../../../../submatrix-utilities/modules/cross-count-attribute/cross-count-attribute.service";
import { ForkCountAttributeService } from "../../../../../submatrix-utilities/modules/fork-count-attribute/fork-count-attribute.service";
import { DotCountAttributeService } from "../../../../../submatrix-utilities/modules/point-utilities/modules/density-attribute/dot-count-attribute.service";
import { LongestVerticalRunLengthAttributeService } from "../../../../../submatrix-utilities/modules/run-utilities/longest-vertical-run-length-attribute.service";

import type {
  AttributeContext,
  AttributeEvaluator,
  AttributeMetadata,
} from "../../../../../../attributes.types";

/**
 * Whether a Code's repeating unit is an arcade — rails whose teeth hang
 * the band's full depth and interleave: every free end is the tip of a
 * tooth, so free ends and forks pair off, and the rails close a loop around
 * the band.
 */
@Injectable()
export class IsArcadeAttributeService implements AttributeEvaluator<boolean> {
  // 🏗 Dependency Injection

  constructor(
    @Inject(BettiNumber1CountAttributeService)
    private readonly bettiNumber1CountService: BettiNumber1CountAttributeService,
    @Inject(CrossCountAttributeService)
    private readonly crossCountService: CrossCountAttributeService,
    @Inject(DotCountAttributeService)
    private readonly dotCountService: DotCountAttributeService,
    @Inject(ForkCountAttributeService)
    private readonly forkCountService: ForkCountAttributeService,
    @Inject(FreeEndCountAttributeService)
    private readonly freeEndCountService: FreeEndCountAttributeService,
    @Inject(LongestVerticalRunLengthAttributeService)
    private readonly longestVerticalRunLengthService: LongestVerticalRunLengthAttributeService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  /** Names and explains `isArcade` for catalogs and inspectors. */
  public readonly metadata: AttributeMetadata<boolean> = {
    category: "compound",
    description:
      "Whether the unit has no cross or bare dot, at least two forks, exactly as many free ends as forks, at least one loop, and a vertical run rows - 1 edges long.",
    formula: String.raw`n_{\text{cross}} = 0 \wedge n_{\text{dot}} = 0 \wedge n_{\text{fork}} \geq 2 \wedge \left|V_1\right| = n_{\text{fork}} \wedge \beta_1 \geq 1 \wedge \ell_v = r - 1`,
    key: "isArcade",
    name: "Is Arcade",
    valueType: "boolean",
  };

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Checks the unit is looped rails with one full-depth tooth per fork. */
  public compute(context: AttributeContext): boolean {
    const forks = this.forkCountService.compute(context);

    return (
      this.crossCountService.compute(context) === 0 &&
      this.dotCountService.compute(context) === 0 &&
      forks >= 2 &&
      this.freeEndCountService.compute(context) === forks &&
      this.bettiNumber1CountService.compute(context) >= 1 &&
      this.longestVerticalRunLengthService.compute(context) === context.rows - 1
    );
  }
}
