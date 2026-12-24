import { Inject, Injectable } from "@nestjs/common";

import { BettiNumber0CountAttributeService } from "../path-utilities/modules/betti-number-0-count-attribute/betti-number-0-count-attribute.service";
import { BettiNumber1CountAttributeService } from "../path-utilities/modules/betti-number-0-count-attribute/betti-number-1-count-attribute.service";
import { FreeEndCountAttributeService } from "../path-utilities/modules/betti-number-0-count-attribute/free-end-count-attribute.service";
import { InflectionCountAttributeService } from "../path-utilities/modules/inflection-count-attribute/inflection-count-attribute.service";
import { MaxMonotonicTurnLengthAttributeService as MaximumMonotonicTurnLengthAttributeService } from "../path-utilities/modules/inflection-count-attribute/max-monotonic-turn-length-attribute.service";
import { TotalTurnCountAttributeService } from "../path-utilities/modules/inflection-count-attribute/total-turn-count-attribute.service";
import { TightestTurnCountAttributeService } from "../path-utilities/modules/reverses-at-its-tightest-turn-attribute/tightest-turn-count-attribute.service";
import { TileCrossingCountAttributeService } from "../path-utilities/modules/tile-crossing-component-delta-count-attribute/tile-crossing-count-attribute.service";
import { ForkCountAttributeService } from "../submatrix-utilities/modules/fork-count-attribute/fork-count-attribute.service";
import { DoubleHorizontalEdgeCountAttributeService } from "../submatrix-utilities/modules/point-utilities/modules/double-horizontal-edge-count-attribute/double-horizontal-edge-count-attribute.service";
import { LongestHorizontalRunLengthAttributeService } from "../submatrix-utilities/modules/run-utilities/longest-horizontal-run-length-attribute.service";
import { LongestVerticalRunLengthAttributeService } from "../submatrix-utilities/modules/run-utilities/longest-vertical-run-length-attribute.service";

import type {
  AttributeContext,
  AttributeEvaluator,
  AttributeEvaluatorGroup,
  AttributeMetadata,
} from "../../attributes.types";

/**
 * Whether a repeating unit's attributes compare with each other or with its size,
 * one yes-or-no evaluator per comparison the named patterns make.
 */
@Injectable()
export class ComparisonAttributesService implements AttributeEvaluatorGroup<boolean> {
  // 🏗 Dependency Injection

  constructor(
    @Inject(BettiNumber0CountAttributeService)
    private readonly bettiNumber0Service: BettiNumber0CountAttributeService,
    @Inject(BettiNumber1CountAttributeService)
    private readonly bettiNumber1Service: BettiNumber1CountAttributeService,
    @Inject(DoubleHorizontalEdgeCountAttributeService)
    private readonly doubleHorizontalEdgeService: DoubleHorizontalEdgeCountAttributeService,
    @Inject(ForkCountAttributeService)
    private readonly forkService: ForkCountAttributeService,
    @Inject(FreeEndCountAttributeService)
    private readonly freeEndService: FreeEndCountAttributeService,
    @Inject(InflectionCountAttributeService)
    private readonly inflectionService: InflectionCountAttributeService,
    @Inject(LongestHorizontalRunLengthAttributeService)
    private readonly longestHorizontalRunService: LongestHorizontalRunLengthAttributeService,
    @Inject(LongestVerticalRunLengthAttributeService)
    private readonly longestVerticalRunService: LongestVerticalRunLengthAttributeService,
    @Inject(MaximumMonotonicTurnLengthAttributeService)
    private readonly longestOneWayTurnService: MaximumMonotonicTurnLengthAttributeService,
    @Inject(TightestTurnCountAttributeService)
    private readonly tightestTurnService: TightestTurnCountAttributeService,
    @Inject(TileCrossingCountAttributeService)
    private readonly tileCrossingService: TileCrossingCountAttributeService,
    @Inject(TotalTurnCountAttributeService)
    private readonly totalTurnService: TotalTurnCountAttributeService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  /** Every comparison: equalities, then the at-least ones, then at-most. */
  public readonly evaluators: readonly AttributeEvaluator<boolean>[] = [
    this.comparison({
      description:
        "Whether the longest run of same-handed turns equals 2 rows - 2.",
      formula: String.raw`\mu = 2r - 2`,
      holds: (context) =>
        this.longestOneWayTurnService.compute(context) === 2 * context.rows - 2,
      key: "longestOneWayTurnEqualsTwiceRowsMinusTwo",
      name: "Longest One-Way Turn Equals Twice Rows Minus Two",
    }),
    this.comparison({
      description: "Whether the longest run of same-handed turns equals rows.",
      formula: String.raw`\mu = r`,
      holds: (context) =>
        this.longestOneWayTurnService.compute(context) === context.rows,
      key: "longestOneWayTurnEqualsRows",
      name: "Longest One-Way Turn Equals Rows",
    }),
    this.comparison({
      description:
        "Whether the longest run of same-handed turns equals rows - 1.",
      formula: String.raw`\mu = r - 1`,
      holds: (context) =>
        this.longestOneWayTurnService.compute(context) === context.rows - 1,
      key: "longestOneWayTurnEqualsRowsMinusOne",
      name: "Longest One-Way Turn Equals Rows Minus One",
    }),
    this.comparison({
      description: "Whether there are as many tightest turns as free ends.",
      formula: String.raw`n_{\text{hairpin}} = \left|V_1\right|`,
      holds: (context) =>
        this.tightestTurnService.compute(context) ===
        this.freeEndService.compute(context),
      key: "tightestTurnsEqualFreeEnds",
      name: "Tightest Turns Equal Free Ends",
    }),
    this.comparison({
      description:
        "Whether there are as many tightest turns as connected components.",
      formula: String.raw`n_{\text{hairpin}} = \beta_0`,
      holds: (context) =>
        this.tightestTurnService.compute(context) ===
        this.bettiNumber0Service.compute(context),
      key: "tightestTurnsEqualComponents",
      name: "Tightest Turns Equal Components",
    }),
    this.comparison({
      description:
        "Whether there are twice as many free ends as connected components.",
      formula: String.raw`\left|V_1\right| = 2\beta_0`,
      holds: (context) =>
        this.freeEndService.compute(context) ===
        2 * this.bettiNumber0Service.compute(context),
      key: "freeEndsEqualTwiceComponents",
      name: "Free Ends Equal Twice Components",
    }),
    this.comparison({
      description: "Whether there are as many free ends as forks.",
      formula: String.raw`\left|V_1\right| = n_{\text{fork}}`,
      holds: (context) =>
        this.freeEndService.compute(context) ===
        this.forkService.compute(context),
      key: "freeEndsEqualForks",
      name: "Free Ends Equal Forks",
    }),
    this.comparison({
      description:
        "Whether the total turns equal 2 rows times the connected components.",
      formula: String.raw`\tau = 2r\beta_0`,
      holds: (context) =>
        this.totalTurnService.compute(context) ===
        2 * context.rows * this.bettiNumber0Service.compute(context),
      key: "totalTurnsEqualTwiceRowsTimesComponents",
      name: "Total Turns Equal Twice Rows Times Components",
    }),
    this.comparison({
      description:
        "Whether there are as many inflections as connected components.",
      formula: String.raw`n_{\text{inflection}} = \beta_0`,
      holds: (context) =>
        this.inflectionService.compute(context) ===
        this.bettiNumber0Service.compute(context),
      key: "inflectionsEqualComponents",
      name: "Inflections Equal Components",
    }),
    this.comparison({
      description: "Whether the longest horizontal run spans rows - 1 edges.",
      formula: String.raw`\ell_h = r - 1`,
      holds: (context) =>
        this.longestHorizontalRunService.compute(context) === context.rows - 1,
      key: "longestHorizontalRunEqualsRowsMinusOne",
      name: "Longest Horizontal Run Equals Rows Minus One",
    }),
    this.comparison({
      description:
        "Whether the longest horizontal run spans columns - 1 edges.",
      formula: String.raw`\ell_h = p - 1`,
      holds: (context) =>
        this.longestHorizontalRunService.compute(context) ===
        context.columns - 1,
      key: "longestHorizontalRunEqualsColumnsMinusOne",
      name: "Longest Horizontal Run Equals Columns Minus One",
    }),
    this.comparison({
      description: "Whether the longest vertical run spans rows - 1 edges.",
      formula: String.raw`\ell_v = r - 1`,
      holds: (context) =>
        this.longestVerticalRunService.compute(context) === context.rows - 1,
      key: "longestVerticalRunEqualsRowsMinusOne",
      name: "Longest Vertical Run Equals Rows Minus One",
    }),
    this.comparison({
      description: "Whether the longest vertical run spans rows - 2 edges.",
      formula: String.raw`\ell_v = r - 2`,
      holds: (context) =>
        this.longestVerticalRunService.compute(context) === context.rows - 2,
      key: "longestVerticalRunEqualsRowsMinusTwo",
      name: "Longest Vertical Run Equals Rows Minus Two",
    }),
    this.comparison({
      description: "Whether the repeating unit is 2 rows - 2 columns wide.",
      formula: String.raw`p = 2r - 2`,
      holds: (context) => context.columns === 2 * context.rows - 2,
      key: "columnsEqualTwiceRowsMinusTwo",
      name: "Columns Equal Twice Rows Minus Two",
    }),
    this.comparison({
      description: "Whether there are as many independent cycles as rows.",
      formula: String.raw`\beta_1 = r`,
      holds: (context) =>
        this.bettiNumber1Service.compute(context) === context.rows,
      key: "independentCyclesEqualRows",
      name: "Independent Cycles Equal Rows",
    }),
    this.comparison({
      description:
        "Whether the ink crosses the tile edge as many times as there are rows.",
      formula: String.raw`n_{\text{tile}} = r`,
      holds: (context) =>
        this.tileCrossingService.compute(context) === context.rows,
      key: "tileCrossingsEqualRows",
      name: "Tile Crossings Equal Rows",
    }),
    this.comparison({
      description:
        "Whether the longest run of same-handed turns exceeds the tightest turns by at least four.",
      formula: String.raw`\mu - n_{\text{hairpin}} \geq 4`,
      holds: (context) =>
        this.longestOneWayTurnService.compute(context) -
          this.tightestTurnService.compute(context) >=
        4,
      key: "longestOneWayTurnExceedsTightestTurnsByAtLeastFour",
      name: "Longest One-Way Turn Exceeds Tightest Turns By At Least Four",
    }),
    this.comparison({
      description:
        "Whether the longest run of same-handed turns exceeds the inflections by at least six.",
      formula: String.raw`\mu - n_{\text{inflection}} \geq 6`,
      holds: (context) =>
        this.longestOneWayTurnService.compute(context) -
          this.inflectionService.compute(context) >=
        6,
      key: "longestOneWayTurnExceedsInflectionsByAtLeastSix",
      name: "Longest One-Way Turn Exceeds Inflections By At Least Six",
    }),
    this.comparison({
      description:
        "Whether at least columns - 1 points run straight east and west.",
      formula: String.raw`n_{EW} \geq p - 1`,
      holds: (context) =>
        this.doubleHorizontalEdgeService.compute(context) >=
        context.columns - 1,
      key: "doubleHorizontalEdgesAreAtLeastColumnsMinusOne",
      name: "Double Horizontal Edges Are At Least Columns Minus One",
    }),
    this.comparison({
      description:
        "Whether the ink makes at most two turns, over every strand.",
      formula: String.raw`\tau \leq 2`,
      holds: (context) => this.totalTurnService.compute(context) <= 2,
      key: "totalTurnCountIsAtMostTwo",
      name: "Total Turn Count Is At Most Two",
    }),
  ];

  // 🔏 Private Methods

  /** One comparison as an evaluator in the `comparison` category. */
  private comparison({
    holds,
    ...metadata
  }: Pick<
    AttributeMetadata<boolean>,
    "description" | "formula" | "key" | "name"
  > & {
    readonly holds: (context: AttributeContext) => boolean;
  }): AttributeEvaluator<boolean> {
    return {
      compute: holds,
      metadata: { ...metadata, category: "comparison", valueType: "boolean" },
    };
  }

  // 🌎 Public Methods
}
