import { Inject, Injectable } from "@nestjs/common";

import { BettiNumber0CountAttributeService } from "../../../../../path-utilities/modules/betti-number-0-count-attribute/betti-number-0-count-attribute.service";
import { BettiNumber1CountAttributeService } from "../../../../../path-utilities/modules/betti-number-0-count-attribute/betti-number-1-count-attribute.service";
import { TotalTurnCountAttributeService } from "../../../../../path-utilities/modules/inflection-count-attribute/total-turn-count-attribute.service";
import { CrossCountAttributeService } from "../../../../../submatrix-utilities/modules/cross-count-attribute/cross-count-attribute.service";
import { ForkCountAttributeService } from "../../../../../submatrix-utilities/modules/fork-count-attribute/fork-count-attribute.service";

import type {
  AttributeContext,
  AttributeEvaluator,
  AttributeMetadata,
} from "../../../../../../attributes.types";

/**
 * Whether a Code's repeating unit is a comb — one tree with at least two
 * forks whose teeth branch off a spine almost without turning: two quarter
 * turns at most, for the spine's own ends.
 */
@Injectable()
export class IsCombAttributeService implements AttributeEvaluator<boolean> {
  // 🏗 Dependency Injection

  constructor(
    @Inject(BettiNumber0CountAttributeService)
    private readonly bettiNumber0CountService: BettiNumber0CountAttributeService,
    @Inject(BettiNumber1CountAttributeService)
    private readonly bettiNumber1CountService: BettiNumber1CountAttributeService,
    @Inject(CrossCountAttributeService)
    private readonly crossCountService: CrossCountAttributeService,
    @Inject(ForkCountAttributeService)
    private readonly forkCountService: ForkCountAttributeService,
    @Inject(TotalTurnCountAttributeService)
    private readonly totalTurnCountService: TotalTurnCountAttributeService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  /** Names and explains `isComb` for catalogs and inspectors. */
  public readonly metadata: AttributeMetadata<boolean> = {
    category: "compound",
    description:
      "Whether the unit is one acyclic component with no cross, at least two forks, and at most two quarter turns.",
    formula: String.raw`\beta_0 = 1 \wedge \beta_1 = 0 \wedge n_{\text{cross}} = 0 \wedge n_{\text{fork}} \geq 2 \wedge \tau \leq 2`,
    key: "isComb",
    name: "Is Comb",
    valueType: "boolean",
  };

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Checks the unit is one straight-toothed tree with at least two forks. */
  public compute(context: AttributeContext): boolean {
    return (
      this.bettiNumber0CountService.compute(context) === 1 &&
      this.bettiNumber1CountService.compute(context) === 0 &&
      this.crossCountService.compute(context) === 0 &&
      this.forkCountService.compute(context) >= 2 &&
      this.totalTurnCountService.compute(context) <= 2
    );
  }
}
