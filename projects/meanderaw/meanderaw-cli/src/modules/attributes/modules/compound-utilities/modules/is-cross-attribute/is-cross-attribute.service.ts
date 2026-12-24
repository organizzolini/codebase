import { Inject, Injectable } from "@nestjs/common";

import { FreeEndCountAttributeService } from "../../../path-utilities/modules/betti-number-0-count-attribute/free-end-count-attribute.service";
import { CrossCountAttributeService } from "../../../submatrix-utilities/modules/cross-count-attribute/cross-count-attribute.service";
import { ForkCountAttributeService } from "../../../submatrix-utilities/modules/fork-count-attribute/fork-count-attribute.service";
import { DotCountAttributeService } from "../../../submatrix-utilities/modules/point-utilities/modules/density-attribute/dot-count-attribute.service";

import type {
  AttributeContext,
  AttributeEvaluator,
  AttributeMetadata,
} from "../../../../attributes.types";

/**
 * Whether a Code's repeating unit is lines that cross — at least one
 * four-armed point, with no fork, no free end, and no bare dot, so every
 * line runs on through every junction it meets.
 */
@Injectable()
export class IsCrossAttributeService implements AttributeEvaluator<boolean> {
  // 🏗 Dependency Injection

  constructor(
    @Inject(CrossCountAttributeService)
    private readonly crossCountService: CrossCountAttributeService,
    @Inject(DotCountAttributeService)
    private readonly dotCountService: DotCountAttributeService,
    @Inject(ForkCountAttributeService)
    private readonly forkCountService: ForkCountAttributeService,
    @Inject(FreeEndCountAttributeService)
    private readonly freeEndCountService: FreeEndCountAttributeService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  /** Names and explains `isCross` for catalogs and inspectors. */
  public readonly metadata: AttributeMetadata<boolean> = {
    category: "compound",
    description:
      "Whether the unit holds at least one cross point and no fork, free end, or bare dot.",
    formula: String.raw`n_{\text{cross}} > 0 \wedge n_{\text{fork}} = 0 \wedge \left|V_1\right| = 0 \wedge n_{\text{dot}} = 0`,
    key: "isCross",
    name: "Is Cross",
    valueType: "boolean",
  };

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Checks the unit crosses itself with no fork, loose end, or dot. */
  public compute(context: AttributeContext): boolean {
    return (
      this.crossCountService.compute(context) > 0 &&
      this.forkCountService.compute(context) === 0 &&
      this.freeEndCountService.compute(context) === 0 &&
      this.dotCountService.compute(context) === 0
    );
  }
}
