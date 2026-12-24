import { Inject, Injectable } from "@nestjs/common";

import { CrossCountAttributeService } from "../submatrix-utilities/modules/cross-count-attribute/cross-count-attribute.service";
import { ForkCountAttributeService } from "../submatrix-utilities/modules/fork-count-attribute/fork-count-attribute.service";

import type { AttributeContext } from "../../attributes.types";

/**
 * Shared readings every compound predicate that asks for junction-free ink
 * injects, so the question is answered once, from the fork and cross
 * attributes, rather than re-derived per predicate.
 */
@Injectable()
export class CompoundUtilitiesService {
  // 🏗 Dependency Injection

  constructor(
    @Inject(CrossCountAttributeService)
    private readonly crossCountService: CrossCountAttributeService,
    @Inject(ForkCountAttributeService)
    private readonly forkCountService: ForkCountAttributeService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Whether no point of the repeat carries three or four arms — no fork and no cross anywhere. */
  public isJunctionFree(context: AttributeContext): boolean {
    return (
      this.forkCountService.compute(context) === 0 &&
      this.crossCountService.compute(context) === 0
    );
  }
}
