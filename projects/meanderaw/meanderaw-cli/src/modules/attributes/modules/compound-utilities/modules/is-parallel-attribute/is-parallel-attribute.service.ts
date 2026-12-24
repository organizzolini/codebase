import { Inject, Injectable } from "@nestjs/common";

import { MaxMonotonicTurnLengthAttributeService as MaximumMonotonicTurnLengthAttributeService } from "../../../path-utilities/modules/inflection-count-attribute/max-monotonic-turn-length-attribute.service";
import { DotCountAttributeService } from "../../../submatrix-utilities/modules/point-utilities/modules/density-attribute/dot-count-attribute.service";
import { EdgeCountAttributeService } from "../../../submatrix-utilities/modules/point-utilities/modules/double-horizontal-edge-count-attribute/edge-count-attribute.service";
import { CompoundUtilitiesService } from "../../compound-utilities.service";

import type {
  AttributeContext,
  AttributeEvaluator,
  AttributeMetadata,
} from "../../../../attributes.types";

/**
 * Whether a Code's repeating unit is parallel strokes — junction-free,
 * dot-free ink that never winds past a U-turn: its longest run of
 * same-handed turns is exactly two, so strands nest or stack beside one
 * another instead of coiling.
 */
@Injectable()
export class IsParallelAttributeService implements AttributeEvaluator<boolean> {
  // 🏗 Dependency Injection

  constructor(
    @Inject(CompoundUtilitiesService)
    private readonly compoundUtilitiesService: CompoundUtilitiesService,
    @Inject(DotCountAttributeService)
    private readonly dotCountService: DotCountAttributeService,
    @Inject(EdgeCountAttributeService)
    private readonly edgeCountService: EdgeCountAttributeService,
    @Inject(MaximumMonotonicTurnLengthAttributeService)
    private readonly maximumMonotonicTurnLengthService: MaximumMonotonicTurnLengthAttributeService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  /** Names and explains `isParallel` for catalogs and inspectors. */
  public readonly metadata: AttributeMetadata<boolean> = {
    category: "compound",
    description:
      "Whether the unit is inked, junction-free, and dot-free, and its longest run of consecutive same-handed turns is exactly two.",
    formula: String.raw`n_{\text{fork}} = n_{\text{cross}} = 0 \wedge n_{\text{dot}} = 0 \wedge |E| > 0 \wedge \mu = 2`,
    key: "isParallel",
    name: "Is Parallel",
    valueType: "boolean",
  };

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Checks the unit is junction-free strokes that turn back at most once in a row. */
  public compute(context: AttributeContext): boolean {
    return (
      this.compoundUtilitiesService.isJunctionFree(context) &&
      this.dotCountService.compute(context) === 0 &&
      this.edgeCountService.compute(context) > 0 &&
      this.maximumMonotonicTurnLengthService.compute(context) === 2
    );
  }
}
