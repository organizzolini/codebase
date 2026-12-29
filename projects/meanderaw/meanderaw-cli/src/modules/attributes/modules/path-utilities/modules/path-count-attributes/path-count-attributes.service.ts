import { Inject, Injectable } from "@nestjs/common";

import { PathUtilitiesService } from "../../path-utilities.service";
import { ConnectivityService } from "../connectivity/connectivity.service";

import { PATH_COUNTS } from "./path-count-attributes.constants";

import type {
  AttributeEvaluator,
  AttributeEvaluatorGroup,
} from "../../../../attributes.types";
import type { Strand } from "../../path.types";
import type { PathCounts, TurnCounts } from "./path-count-attributes.types";
import type { Matrix } from "@codebase/meanderaw-core";

/**
 * Provides the evaluators of every count in {@link PATH_COUNTS}. A
 * matrix is measured once for all of them.
 */
@Injectable()
export class PathCountAttributesService implements AttributeEvaluatorGroup<number> {
  // 🏗 Dependency Injection

  constructor(
    @Inject(ConnectivityService)
    private readonly connectivityService: ConnectivityService,
    @Inject(PathUtilitiesService)
    private readonly pathUtilitiesService: PathUtilitiesService,
  ) {}

  // 🔐 Private Fields

  /** Each matrix's counts, measured once, assuming no mutation. */
  private readonly countsByMatrix = new WeakMap<Matrix, PathCounts>();

  // 🔑 Public Fields

  /** One evaluator per path count, such as `freeEndCount`. */
  public readonly evaluators: readonly AttributeEvaluator<number>[] =
    PATH_COUNTS.map((count) => ({
      compute: ({ matrix }): number => this.counts(matrix)[count.key],
      metadata: { ...count, category: "path", valueType: "number" },
    }));

  // 🔏 Private Methods

  /** A matrix's counts, measured the first time it is asked for. */
  private counts(matrix: Matrix): PathCounts {
    const measured = this.countsByMatrix.get(matrix);
    if (measured !== undefined) {
      return measured;
    }

    const counts = this.measure(matrix);
    this.countsByMatrix.set(matrix, counts);
    return counts;
  }

  /** Measures every path count, reading the matrix as a cyclic band and as a lone tile. */
  private measure(matrix: Matrix): PathCounts {
    const band = this.connectivityService.connectivity(matrix);
    const tile = this.connectivityService.connectivity(matrix, true);
    const bandEdges = this.connectivityService.edges(matrix, false);
    const tileEdges = this.connectivityService.edges(matrix, true);

    return {
      bettiNumber0Count: band.components,
      bettiNumber1Count: band.cycles,
      bottomBorderTouchCount: this.pathUtilitiesService.rowTouchCount(
        bandEdges,
        matrix.length - 1,
      ),
      freeEndCount: band.freeEnds,
      runningPieceCount: this.connectivityService.runningPieces(matrix),
      tileCrossingComponentDeltaCount:
        this.connectivityService.tileCrossingComponentDelta(matrix),
      tileCrossingCount: bandEdges.length - tileEdges.length,
      tileCrossingCycleCount: band.cycles - tile.cycles,
      topBorderTouchCount: this.pathUtilitiesService.rowTouchCount(
        bandEdges,
        0,
      ),
      ...this.turnCounts(this.pathUtilitiesService.strands(bandEdges)),
    };
  }

  /** Counts the turns along every strand, straight steps skipped except where a hairpin is sought. */
  private turnCounts(strands: readonly Strand[]): TurnCounts {
    let inflectionCount = 0;
    let longestMonotonicTurnLength = 0;
    let tightestTurnCount = 0;
    let totalTurnCount = 0;

    for (const strand of strands) {
      const { closed, turns } = strand;
      const signed = this.pathUtilitiesService.signedTurns(strand);

      inflectionCount += this.pathUtilitiesService
        .neighborPairs(signed, closed)
        .filter(([previous, next]) => previous !== next).length;
      longestMonotonicTurnLength = Math.max(
        longestMonotonicTurnLength,
        this.pathUtilitiesService.longestRun(signed, closed),
      );
      tightestTurnCount += this.pathUtilitiesService
        .neighborPairs(turns, closed)
        .filter(
          ([previous, next]) => previous !== 0 && previous === next,
        ).length;
      totalTurnCount += signed.length;
    }

    return {
      inflectionCount,
      maxMonotonicTurnLength: longestMonotonicTurnLength,
      tightestTurnCount,
      totalTurnCount,
    };
  }

  // 🌎 Public Methods
}
