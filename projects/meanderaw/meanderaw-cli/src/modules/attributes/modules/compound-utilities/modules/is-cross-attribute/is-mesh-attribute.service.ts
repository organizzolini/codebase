import { Inject, Injectable } from "@nestjs/common";

import { FreeEndCountAttributeService } from "../../../path-utilities/modules/betti-number-0-count-attribute/free-end-count-attribute.service";
import { TileCrossingCountAttributeService } from "../../../path-utilities/modules/tile-crossing-component-delta-count-attribute/tile-crossing-count-attribute.service";
import { CornerCountAttributeService } from "../../../submatrix-utilities/modules/corner-count-attribute/corner-count-attribute.service";
import { CrossCountAttributeService } from "../../../submatrix-utilities/modules/cross-count-attribute/cross-count-attribute.service";
import { DotCountAttributeService } from "../../../submatrix-utilities/modules/point-utilities/modules/density-attribute/dot-count-attribute.service";
import { LongestVerticalRunLengthAttributeService } from "../../../submatrix-utilities/modules/run-utilities/longest-vertical-run-length-attribute.service";

import type {
  AttributeContext,
  AttributeEvaluator,
  AttributeMetadata,
} from "../../../../attributes.types";

/**
 * Whether a Code's repeating unit is a full grid — crossing lines with no
 * corner, no free end, and no bare dot, every row wrapping across the tile
 * edge and some column spanning the band's full depth.
 */
@Injectable()
export class IsMeshAttributeService implements AttributeEvaluator<boolean> {
  // 🏗 Dependency Injection

  constructor(
    @Inject(CornerCountAttributeService)
    private readonly cornerCountService: CornerCountAttributeService,
    @Inject(CrossCountAttributeService)
    private readonly crossCountService: CrossCountAttributeService,
    @Inject(DotCountAttributeService)
    private readonly dotCountService: DotCountAttributeService,
    @Inject(FreeEndCountAttributeService)
    private readonly freeEndCountService: FreeEndCountAttributeService,
    @Inject(LongestVerticalRunLengthAttributeService)
    private readonly longestVerticalRunLengthService: LongestVerticalRunLengthAttributeService,
    @Inject(TileCrossingCountAttributeService)
    private readonly tileCrossingCountService: TileCrossingCountAttributeService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  /** Names and explains `isMesh` for catalogs and inspectors. */
  public readonly metadata: AttributeMetadata<boolean> = {
    category: "compound",
    description:
      "Whether the unit holds a cross, no corner, no free end, and no bare dot, crosses the tile edge once per row, and runs a vertical line rows - 1 edges long.",
    formula: String.raw`n_{\text{cross}} > 0 \wedge n_{\text{corner}} = 0 \wedge \left|V_1\right| = 0 \wedge n_{\text{dot}} = 0 \wedge n_{\text{tile}} = r \wedge \ell_v = r - 1`,
    key: "isMesh",
    name: "Is Mesh",
    valueType: "boolean",
  };

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Checks the unit is crossing lines that span both directions with nothing loose. */
  public compute(context: AttributeContext): boolean {
    const { rows } = context;

    return (
      this.crossCountService.compute(context) > 0 &&
      this.cornerCountService.compute(context) === 0 &&
      this.freeEndCountService.compute(context) === 0 &&
      this.dotCountService.compute(context) === 0 &&
      this.tileCrossingCountService.compute(context) === rows &&
      this.longestVerticalRunLengthService.compute(context) === rows - 1
    );
  }
}
