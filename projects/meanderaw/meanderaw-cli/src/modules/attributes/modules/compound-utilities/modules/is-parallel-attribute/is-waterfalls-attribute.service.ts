import { Inject, Injectable } from "@nestjs/common";

import { MaxMonotonicTurnLengthAttributeService as MaximumMonotonicTurnLengthAttributeService } from "../../../path-utilities/modules/inflection-count-attribute/max-monotonic-turn-length-attribute.service";
import { IsSingleArcAttributeService } from "../is-closed-loop-attribute/is-single-arc-attribute.service";

import type {
  AttributeContext,
  AttributeEvaluator,
  AttributeMetadata,
} from "../../../../attributes.types";

/**
 * Whether a Code's repeating unit is a waterfall — a single open arc that
 * never turns the same way twice in a row, so it steps down in a
 * staircase rather than winding.
 */
@Injectable()
export class IsWaterfallsAttributeService implements AttributeEvaluator<boolean> {
  // 🏗 Dependency Injection

  constructor(
    @Inject(IsSingleArcAttributeService)
    private readonly isSingleArcService: IsSingleArcAttributeService,
    @Inject(MaximumMonotonicTurnLengthAttributeService)
    private readonly maximumMonotonicTurnLengthService: MaximumMonotonicTurnLengthAttributeService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  /** Names and explains `isWaterfalls` for catalogs and inspectors. */
  public readonly metadata: AttributeMetadata<boolean> = {
    category: "compound",
    description:
      "Whether the unit is a single open arc whose longest run of consecutive same-handed turns is one.",
    formula: String.raw`\text{isSingleArc} \wedge \mu = 1`,
    key: "isWaterfalls",
    name: "Is Waterfalls",
    valueType: "boolean",
  };

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Checks the unit is one arc that alternates every turn. */
  public compute(context: AttributeContext): boolean {
    return (
      this.isSingleArcService.compute(context) &&
      this.maximumMonotonicTurnLengthService.compute(context) === 1
    );
  }
}
