import { Inject, Injectable } from "@nestjs/common";

import { DotCountAttributeService } from "../../../submatrix-utilities/modules/point-utilities/modules/density-attribute/dot-count-attribute.service";
import { EdgeCountAttributeService } from "../../../submatrix-utilities/modules/point-utilities/modules/double-horizontal-edge-count-attribute/edge-count-attribute.service";
import { EastEdgeCountAttributeService } from "../../../submatrix-utilities/modules/point-utilities/modules/east-edge-count-attribute/east-edge-count-attribute.service";
import { LongestVerticalRunLengthAttributeService } from "../../../submatrix-utilities/modules/run-utilities/longest-vertical-run-length-attribute.service";

import type {
  AttributeContext,
  AttributeEvaluator,
  AttributeMetadata,
} from "../../../../attributes.types";

/**
 * Whether a Code's repeating unit is vertical bars only — no ink runs
 * east, every point is inked, and some bar spans the band's full depth.
 */
@Injectable()
export class IsBarsAttributeService implements AttributeEvaluator<boolean> {
  // 🏗 Dependency Injection

  constructor(
    @Inject(DotCountAttributeService)
    private readonly dotCountService: DotCountAttributeService,
    @Inject(EastEdgeCountAttributeService)
    private readonly eastEdgeCountService: EastEdgeCountAttributeService,
    @Inject(EdgeCountAttributeService)
    private readonly edgeCountService: EdgeCountAttributeService,
    @Inject(LongestVerticalRunLengthAttributeService)
    private readonly longestVerticalRunLengthService: LongestVerticalRunLengthAttributeService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  /** Names and explains `isBars` for catalogs and inspectors. */
  public readonly metadata: AttributeMetadata<boolean> = {
    category: "compound",
    description:
      "Whether no point carries an east arm, no point is a bare dot, and the longest vertical run spans rows - 1 edges.",
    formula: String.raw`n_{E} = 0 \wedge n_{\text{dot}} = 0 \wedge \ell_v = r - 1 \wedge |E| > 0`,
    key: "isBars",
    name: "Is Bars",
    valueType: "boolean",
  };

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Checks the ink is vertical only, fully inked, and spans the band. */
  public compute(context: AttributeContext): boolean {
    return (
      this.edgeCountService.compute(context) > 0 &&
      this.eastEdgeCountService.compute(context) === 0 &&
      this.dotCountService.compute(context) === 0 &&
      this.longestVerticalRunLengthService.compute(context) === context.rows - 1
    );
  }
}
