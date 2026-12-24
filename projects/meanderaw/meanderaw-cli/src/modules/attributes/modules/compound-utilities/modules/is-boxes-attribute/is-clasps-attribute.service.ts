import { Inject, Injectable } from "@nestjs/common";

import { EndsAreLatticeNeighborsAttributeService } from "../../../path-utilities/modules/end-utilities/ends-are-lattice-neighbors-attribute.service";
import { MaxMonotonicTurnLengthAttributeService as MaximumMonotonicTurnLengthAttributeService } from "../../../path-utilities/modules/inflection-count-attribute/max-monotonic-turn-length-attribute.service";
import { ReversesAtItsTightestTurnAttributeService } from "../../../path-utilities/modules/reverses-at-its-tightest-turn-attribute/reverses-at-its-tightest-turn-attribute.service";
import { LongestHorizontalRunLengthAttributeService } from "../../../submatrix-utilities/modules/run-utilities/longest-horizontal-run-length-attribute.service";
import { CompoundUtilitiesService } from "../../compound-utilities.service";

import type {
  AttributeContext,
  AttributeEvaluator,
  AttributeMetadata,
} from "../../../../attributes.types";

/**
 * Whether a Code's repeating unit is clasps — junction-free hooks at least
 * three rows deep that reverse at their tightest turn, whose longest
 * horizontal run and longest one-handed winding are both `rows - 1`, and
 * whose ends sit apart.
 */
@Injectable()
export class IsClaspsAttributeService implements AttributeEvaluator<boolean> {
  // 🏗 Dependency Injection

  constructor(
    @Inject(CompoundUtilitiesService)
    private readonly compoundUtilitiesService: CompoundUtilitiesService,
    @Inject(EndsAreLatticeNeighborsAttributeService)
    private readonly endsAreLatticeNeighborsService: EndsAreLatticeNeighborsAttributeService,
    @Inject(LongestHorizontalRunLengthAttributeService)
    private readonly longestHorizontalRunLengthService: LongestHorizontalRunLengthAttributeService,
    @Inject(MaximumMonotonicTurnLengthAttributeService)
    private readonly maximumMonotonicTurnLengthService: MaximumMonotonicTurnLengthAttributeService,
    @Inject(ReversesAtItsTightestTurnAttributeService)
    private readonly reversesAtItsTightestTurnService: ReversesAtItsTightestTurnAttributeService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  /** Names and explains `isClasps` for catalogs and inspectors. */
  public readonly metadata: AttributeMetadata<boolean> = {
    category: "compound",
    description:
      "Whether the unit is junction-free, at least three rows deep, reverses at its tightest turn, has free ends that are not lattice neighbors, and both its longest horizontal run and its longest run of same-handed turns equal rows - 1.",
    formula: String.raw`n_{\text{fork}} = n_{\text{cross}} = 0 \wedge r \geq 3 \wedge \text{reversesAtItsTightestTurn} \wedge \neg\,\text{endsAreLatticeNeighbors} \wedge \ell_h = \mu = r - 1`,
    key: "isClasps",
    name: "Is Clasps",
    valueType: "boolean",
  };

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Checks the unit is hooks that wind once per row, less one, and reverse tightly. */
  public compute(context: AttributeContext): boolean {
    const { rows } = context;

    return (
      this.compoundUtilitiesService.isJunctionFree(context) &&
      rows >= 3 &&
      this.reversesAtItsTightestTurnService.compute(context) &&
      !this.endsAreLatticeNeighborsService.compute(context) &&
      this.longestHorizontalRunLengthService.compute(context) === rows - 1 &&
      this.maximumMonotonicTurnLengthService.compute(context) === rows - 1
    );
  }
}
