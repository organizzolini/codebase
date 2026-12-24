import { Inject, Injectable } from "@nestjs/common";

import { BettiNumber1CountAttributeService } from "../../../path-utilities/modules/betti-number-0-count-attribute/betti-number-1-count-attribute.service";
import { NorthEdgeCountAttributeService } from "../../../submatrix-utilities/modules/point-utilities/modules/north-edge-count-attribute/north-edge-count-attribute.service";

import type {
  AttributeContext,
  AttributeEvaluator,
  AttributeMetadata,
} from "../../../../attributes.types";

/**
 * Whether a Code's repeating unit is unbroken horizontal lines — no ink
 * runs north, and every row closes into its own loop around the band.
 */
@Injectable()
export class IsLinesAttributeService implements AttributeEvaluator<boolean> {
  // 🏗 Dependency Injection

  constructor(
    @Inject(BettiNumber1CountAttributeService)
    private readonly bettiNumber1CountService: BettiNumber1CountAttributeService,
    @Inject(NorthEdgeCountAttributeService)
    private readonly northEdgeCountService: NorthEdgeCountAttributeService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  /** Names and explains `isLines` for catalogs and inspectors. */
  public readonly metadata: AttributeMetadata<boolean> = {
    category: "compound",
    description:
      "Whether no point carries a north arm and the band holds exactly one independent loop per row, so every row is an unbroken horizontal line.",
    formula: String.raw`n_{N} = 0 \wedge \beta_1 = r`,
    key: "isLines",
    name: "Is Lines",
    valueType: "boolean",
  };

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Checks the ink is horizontal only and every row wraps around the band. */
  public compute(context: AttributeContext): boolean {
    return (
      this.northEdgeCountService.compute(context) === 0 &&
      this.bettiNumber1CountService.compute(context) === context.rows
    );
  }
}
