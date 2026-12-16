import { Injectable } from "@nestjs/common";

import { DataSource } from "@codebase/sempientor-db";

import {
  BATCH_SIZE,
  SEMANTIC_SURVEY_MARKER,
  SURVEY_SQL,
} from "../cluster-affix-senses/modules/compose-coinages/compose-coinages.constants";

import { ReduceDomainService } from "./modules/reduce-domain/reduce-domain.service";
import {
  DEGENERATE_RANGE,
  EDGE_TOLERANCE,
  GAP_COUNT_SQL,
  NEIGHBOR_COUNT,
  RECORDED_CELLS_SQL,
  SEMANTIC_GAPS_SQL,
  surveySemanticInputSchema,
} from "./survey-semantic.constants";

import type {
  ReducedAxis,
  ReducedPoint,
  ReducedSubspace,
} from "./modules/reduce-domain/reduce-domain.types";
import type {
  BinnedAxis,
  CellBound,
  CellNeighbor,
  CellRanking,
  CellRecord,
  RankedCell,
  SurveySemanticInput,
  SurveySemanticSummary,
} from "./survey-semantic.types";
import type { EntityManager } from "typeorm";

/**
 * Surveys the empty cells of a reduced semantic space: reduces a domain to
 * named axes, cuts each into equal bins, and records the cells no sense falls
 * in as gap rows, ranked by occupied cells touching them. A rerun only adds.
 */
@Injectable()
export class SurveySemanticService {
  // 🏗 Dependency Injection

  constructor(
    private readonly dataSource: DataSource,
    private readonly reduceDomain: ReduceDomainService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** One bound per axis: the bin's edges, the last bin ending at the maximum. */
  private boundsOf(
    axes: readonly BinnedAxis[],
    indices: readonly number[],
  ): CellBound[] {
    return axes.map(({ bins, maximum, minimum, name }, axis) => {
      const bin = Number(indices[axis]);
      const width = (maximum - minimum) / bins;

      return {
        axis: name,
        bin: bin + 1,
        bins,
        from: minimum + bin * width,
        to: bin === bins - 1 ? maximum : minimum + (bin + 1) * width,
      };
    });
  }

  /** The cell's identity: each axis with its one-based bin out of the axis's bins. */
  private cellKey(
    bounds: readonly Pick<CellBound, "axis" | "bin" | "bins">[],
  ): string {
    return bounds
      .map(({ axis, bin, bins }) => `${axis}:${bin}/${bins}`)
      .join(" | ");
  }

  /** How many occupied cells touch each unoccupied cell the grid holds, corners included. */
  private countTouching(
    axes: readonly BinnedAxis[],
    cells: readonly (readonly number[])[],
    occupied: ReadonlyMap<string, readonly number[]>,
  ): Map<string, number> {
    const touching = new Map<string, number>();
    const offsets = [...this.offsetsOf(axes.length)];

    for (const cell of cells) {
      for (const offset of offsets) {
        const next = cell.map((index, axis) => index + Number(offset[axis]));
        const inside = axes.every(({ bins }, axis) => {
          const index = Number(next[axis]);

          return index >= 0 && index < bins;
        });
        const key = next.join(",");

        if (inside && !occupied.has(key)) {
          touching.set(key, (touching.get(key) ?? 0) + 1);
        }
      }
    }

    return touching;
  }

  /** The cells of the grid no point falls in, the most touched by occupied cells first. */
  private emptyCells(
    binned: readonly BinnedAxis[],
    occupied: ReadonlyMap<string, readonly number[]>,
  ): { indices: number[]; key: string; touching: number }[] {
    const touching = this.countTouching(
      binned,
      [...occupied.values()],
      occupied,
    );

    return [...this.gridOf(binned)]
      .filter((indices) => !occupied.has(indices.join(",")))
      .map((indices) => ({
        indices,
        // Bin indices are single digits, so text order is numeric order.
        key: indices.join(""),
        touching: touching.get(indices.join(",")) ?? 0,
      }))
      .toSorted((a, b) => b.touching - a.touching || (a.key < b.key ? -1 : 1));
  }

  /** Every cell of the grid as zero-based bin indices, the last axis varying fastest. */
  private *gridOf(axes: readonly BinnedAxis[]): Generator<number[]> {
    const indices = axes.map(() => 0);
    const last = axes.map(({ bins }) => bins - 1);

    for (;;) {
      yield [...indices];

      let axis = axes.length - 1;

      while (axis >= 0 && indices[axis] === last[axis]) {
        indices[axis] = 0;
        axis -= 1;
      }

      if (axis < 0) {
        return;
      }

      indices[axis] = Number(indices[axis]) + 1;
    }
  }

  /** Adds the cells the survey does not hold yet, in batches; a cell is held once, by its label. */
  private async insertGaps(
    manager: EntityManager,
    surveyId: string,
    cells: readonly RankedCell[],
  ): Promise<number> {
    const rows = await manager.query<{ cell: CellRecord }[]>(
      RECORDED_CELLS_SQL,
      [surveyId],
    );
    const recorded = new Set(rows.map(({ cell }) => this.cellKey(cell.bounds)));
    const missing = cells.filter(({ form }) => !recorded.has(form));

    for (let start = 0; start < missing.length; start += BATCH_SIZE) {
      const batch = missing.slice(start, start + BATCH_SIZE);

      await manager.query(SEMANTIC_GAPS_SQL, [
        surveyId,
        batch.map(({ cell }) => JSON.stringify(cell)),
        batch.map(({ rank }) => rank),
        batch.map(({ occupiedNeighbors }) => occupiedNeighbors),
      ]);
    }

    return missing.length;
  }

  /** The domain senses nearest the cell's centre, nearest first, ties by sense id. */
  private nearestPoints(
    axes: readonly BinnedAxis[],
    indices: readonly number[],
    points: readonly ReducedPoint[],
  ): CellNeighbor[] {
    const centre = this.boundsOf(axes, indices).map(
      ({ from, to }) => (from + to) / 2,
    );

    return points
      .map(({ coordinates, lemma, partOfSpeech, senseId }) => ({
        distance: Math.hypot(
          ...coordinates.map((value, axis) => value - Number(centre[axis])),
        ),
        lemma,
        partOfSpeech,
        senseId,
      }))
      .toSorted(
        (a, b) => a.distance - b.distance || (a.senseId < b.senseId ? -1 : 1),
      )
      .slice(0, NEIGHBOR_COUNT);
  }

  /** The cells the points fall in, by their bin indices joined with commas. */
  private occupiedCells(
    binned: readonly BinnedAxis[],
    points: ReducedSubspace["points"],
  ): Map<string, readonly number[]> {
    const occupied = new Map<string, readonly number[]>();

    for (const { coordinates } of points) {
      const indices = binned.map((axis, index) =>
        this.binIndex(Number(coordinates[index]), axis),
      );

      occupied.set(indices.join(","), indices);
    }

    return occupied;
  }

  /** The ways to step to a touching cell: each of -1, 0 and 1 per axis, never none. */
  private *offsetsOf(length: number): Generator<number[]> {
    const total = 3 ** length;

    for (let code = 0; code < total; code += 1) {
      const offset = Array.from(
        { length },
        (_, axis) => (Math.floor(code / 3 ** axis) % 3) - 1,
      );

      if (offset.some((step) => step !== 0)) {
        yield offset;
      }
    }
  }

  /** One ranked empty cell: its bounds, its nearest points and its label. */
  private rankedCell(
    context: {
      binned: readonly BinnedAxis[];
      grid: { cells: number; occupied: number };
      points: ReducedSubspace["points"];
    },
    cell: { indices: readonly number[]; rank: number; touching: number },
  ): RankedCell {
    const { binned, grid, points } = context;

    return {
      cell: {
        bounds: this.boundsOf(binned, cell.indices),
        grid,
        neighbors: this.nearestPoints(binned, cell.indices, points),
      },
      form: this.cellLabel(binned, cell.indices),
      occupiedNeighbors: cell.touching,
      rank: cell.rank,
    };
  }

  // 🌎 Public Methods

  /** Cuts each axis into `bins` equal bins between its extremes; an axis with no width is one bin. */
  binAxes(axes: readonly ReducedAxis[], bins: number): BinnedAxis[] {
    return axes.map(({ maximum, minimum, name }) => ({
      bins: maximum - minimum < DEGENERATE_RANGE ? 1 : bins,
      maximum,
      minimum,
      name,
    }));
  }

  /** The zero-based bin of a coordinate: an edge falls in the upper bin and the maximum in the last. */
  binIndex(
    value: number,
    {
      bins,
      maximum,
      minimum,
    }: Pick<BinnedAxis, "bins" | "maximum" | "minimum">,
  ): number {
    if (bins === 1) {
      return 0;
    }

    const scaled = ((value - minimum) / (maximum - minimum)) * bins;

    return Math.min(bins - 1, Math.max(0, Math.floor(scaled + EDGE_TOLERANCE)));
  }

  /** The label of a cell: each axis with its one-based bin out of the axis's bins. */
  cellLabel(axes: readonly BinnedAxis[], indices: readonly number[]): string {
    return this.cellKey(this.boundsOf(axes, indices));
  }

  /** The one row a statement must return, or an error naming what was missing. */
  onlyRow<Row>(rows: readonly Row[], missing: string): Row {
    const [row] = rows;

    if (row === undefined) throw new Error(missing);

    return row;
  }

  /** Every empty cell of the grid the domain leaves, the best `limit` ranked by how many occupied cells touch them. */
  rankEmptyCells(
    { axes, points }: ReducedSubspace,
    bins: number,
    limit: number,
  ): CellRanking {
    const binned = this.binAxes(axes, bins);
    const occupied = this.occupiedCells(binned, points);
    const empty = this.emptyCells(binned, occupied);
    const cells = binned.reduce((total, { bins: count }) => total * count, 1);
    const grid = { cells, occupied: occupied.size };

    return {
      axes: binned,
      cells,
      empty: empty.length,
      occupied: occupied.size,
      ranked: empty
        .slice(0, limit)
        .map(({ indices, touching }, index) =>
          this.rankedCell(
            { binned, grid, points },
            { indices, rank: index + 1, touching },
          ),
        ),
    };
  }

  /** Records the empty cells of the reduced domain, up to the limit, and returns the counts; reruns add only cells not yet recorded. */
  async surveySemantic(
    input: SurveySemanticInput,
  ): Promise<SurveySemanticSummary> {
    const { bins, limit, ...domain } = surveySemanticInputSchema.parse(input);
    const subspace = await this.reduceDomain.reduceDomain(domain);
    const ranking = this.rankEmptyCells(subspace, bins, limit);
    const parameters = { ...domain, bins, survey: SEMANTIC_SURVEY_MARKER };

    return this.dataSource.transaction(async (manager) => {
      const { id: surveyId } = this.onlyRow(
        await manager.query<{ id: string }[]>(SURVEY_SQL, [
          JSON.stringify(parameters),
        ]),
        "The survey upsert returned no row",
      );
      const created = await this.insertGaps(manager, surveyId, ranking.ranked);
      const { count } = this.onlyRow(
        await manager.query<{ count: number }[]>(GAP_COUNT_SQL, [surveyId]),
        "The gap count returned no row",
      );

      return {
        axes: ranking.axes,
        cells: ranking.ranked,
        cellsEmpty: ranking.empty,
        cellsOccupied: ranking.occupied,
        cellsTotal: ranking.cells,
        coinagesCreated: created,
        coinagesExisting: ranking.ranked.length - created,
        coinagesRecorded: count,
        domainSize: subspace.points.length,
        surveyId,
        truncated: ranking.empty > limit,
      };
    });
  }
}
