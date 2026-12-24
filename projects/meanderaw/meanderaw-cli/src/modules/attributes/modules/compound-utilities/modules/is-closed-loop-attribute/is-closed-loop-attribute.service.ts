import { Inject, Injectable } from "@nestjs/common";

import { BettiNumber0CountAttributeService } from "../../../path-utilities/modules/betti-number-0-count-attribute/betti-number-0-count-attribute.service";
import { BettiNumber1CountAttributeService } from "../../../path-utilities/modules/betti-number-0-count-attribute/betti-number-1-count-attribute.service";
import { FreeEndCountAttributeService } from "../../../path-utilities/modules/betti-number-0-count-attribute/free-end-count-attribute.service";
import { CompoundUtilitiesService } from "../../compound-utilities.service";

import type {
  AttributeContext,
  AttributeEvaluator,
  AttributeMetadata,
} from "../../../../attributes.types";

/**
 * Whether a Code's repeating unit is one closed loop — a single connected,
 * junction-free strand that closes exactly one cycle and leaves no free end.
 */
@Injectable()
export class IsClosedLoopAttributeService implements AttributeEvaluator<boolean> {
  // 🏗 Dependency Injection

  constructor(
    @Inject(BettiNumber0CountAttributeService)
    private readonly bettiNumber0CountService: BettiNumber0CountAttributeService,
    @Inject(BettiNumber1CountAttributeService)
    private readonly bettiNumber1CountService: BettiNumber1CountAttributeService,
    @Inject(CompoundUtilitiesService)
    private readonly compoundUtilitiesService: CompoundUtilitiesService,
    @Inject(FreeEndCountAttributeService)
    private readonly freeEndCountService: FreeEndCountAttributeService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  /** Names and explains `isClosedLoop` for catalogs and inspectors. */
  public readonly metadata: AttributeMetadata<boolean> = {
    category: "compound",
    description:
      "Whether the repeating unit is one junction-free closed loop: one component, exactly one cycle, and no free ends.",
    formula: String.raw`\beta_0 = 1 \wedge \beta_1 = 1 \wedge \left|V_1\right| = 0 \wedge n_{\text{fork}} = n_{\text{cross}} = 0`,
    key: "isClosedLoop",
    name: "Is Closed Loop",
    valueType: "boolean",
  };

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Checks the unit is one junction-free component closing one cycle with no free ends. */
  public compute(context: AttributeContext): boolean {
    return (
      this.bettiNumber0CountService.compute(context) === 1 &&
      this.bettiNumber1CountService.compute(context) === 1 &&
      this.freeEndCountService.compute(context) === 0 &&
      this.compoundUtilitiesService.isJunctionFree(context)
    );
  }
}
