import { Inject, Injectable } from "@nestjs/common";

import { BettiNumber0CountAttributeService } from "../../../path-utilities/modules/betti-number-0-count-attribute/betti-number-0-count-attribute.service";
import { BettiNumber1CountAttributeService } from "../../../path-utilities/modules/betti-number-0-count-attribute/betti-number-1-count-attribute.service";
import { FreeEndCountAttributeService } from "../../../path-utilities/modules/betti-number-0-count-attribute/free-end-count-attribute.service";
import { CrossCountAttributeService } from "../../../submatrix-utilities/modules/cross-count-attribute/cross-count-attribute.service";
import { ForkCountAttributeService } from "../../../submatrix-utilities/modules/fork-count-attribute/fork-count-attribute.service";
import { DotCountAttributeService } from "../../../submatrix-utilities/modules/point-utilities/modules/density-attribute/dot-count-attribute.service";

import { IsCombAttributeService } from "./modules/is-arcade-attribute/is-comb-attribute.service";

import type {
  AttributeContext,
  AttributeEvaluator,
  AttributeMetadata,
} from "../../../../attributes.types";

/**
 * Whether a Code's repeating unit is a single fork — one connected, acyclic
 * piece of ink branching at exactly one three-armed point into three free
 * ends, with no cross, no bare dot, and no comb.
 */
@Injectable()
export class IsForkAttributeService implements AttributeEvaluator<boolean> {
  // 🏗 Dependency Injection

  constructor(
    @Inject(BettiNumber0CountAttributeService)
    private readonly bettiNumber0CountService: BettiNumber0CountAttributeService,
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
    @Inject(IsCombAttributeService)
    private readonly isCombService: IsCombAttributeService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  /** Names and explains `isFork` for catalogs and inspectors. */
  public readonly metadata: AttributeMetadata<boolean> = {
    category: "compound",
    description:
      "Whether the repeating unit is one acyclic component with exactly one fork, no cross, three free ends, no bare dots, and is not a comb.",
    formula: String.raw`\beta_0 = 1 \wedge \beta_1 = 0 \wedge n_{\text{fork}} = 1 \wedge n_{\text{cross}} = 0 \wedge \left|V_1\right| = 3 \wedge n_{\text{dot}} = 0 \wedge \neg\,\text{isComb}`,
    key: "isFork",
    name: "Is Fork",
    valueType: "boolean",
  };

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Checks the unit is one acyclic single-fork component with three free ends, no dots, and no comb. */
  public compute(context: AttributeContext): boolean {
    return (
      this.bettiNumber0CountService.compute(context) === 1 &&
      this.bettiNumber1CountService.compute(context) === 0 &&
      this.forkCountService.compute(context) === 1 &&
      this.crossCountService.compute(context) === 0 &&
      this.freeEndCountService.compute(context) === 3 &&
      this.dotCountService.compute(context) === 0 &&
      !this.isCombService.compute(context)
    );
  }
}
