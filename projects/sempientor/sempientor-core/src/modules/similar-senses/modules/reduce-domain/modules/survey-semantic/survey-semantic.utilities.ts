import {
  DEGENERATE_RANGE,
  EDGE_TOLERANCE,
  NEIGHBOR_COUNT,
} from "./survey-semantic.constants";

import type {
  ReducedAxis,
  ReducedPoint,
  ReducedSubspace,
} from "../../reduce-domain.types";
import type {
  BinnedAxis,
  CellBound,
  CellNeighbor,
  CellRanking,
  RankedCell,
} from "./survey-semantic.types";

// 🌎 Public Functions

/** Cuts each axis into `bins` equal bins between its extremes; an axis with no width is one bin. */
export function binAxes(
  axes: readonly ReducedAxis[],
  bins: number,
): BinnedAxis[] {
  return axes.map(({ maximum, minimum, name }) => ({
    bins: maximum - minimum < DEGENERATE_RANGE ? 1 : bins,
    maximum,
    minimum,
    name,
  }));
}

/** The zero-based bin of a coordinate: an edge falls in the upper bin and the maximum in the last. */
export function binIndex(
  value: number,
  { bins, maximum, minimum }: Pick<BinnedAxis, "bins" | "maximum" | "minimum">,
): number {
  if (bins === 1) {
    return 0;
  }

  const scaled = ((value - minimum) / (maximum - minimum)) * bins;

  return Math.min(bins - 1, Math.max(0, Math.floor(scaled + EDGE_TOLERANCE)));
}

/** The cell's identity: each axis with its one-based bin out of the axis's bins. */
export function cellKey(
  bounds: readonly Pick<CellBound, "axis" | "bin" | "bins">[],
): string {
  return bounds
    .map(({ axis, bin, bins }) => `${axis}:${bin}/${bins}`)
    .join(" | ");
}

/** The label of a cell: each axis with its one-based bin out of the axis's bins. */
export function cellLabel(
  axes: readonly BinnedAxis[],
  indices: readonly number[],
): string {
  return cellKey(boundsOf(axes, indices));
}

/** The one row a statement must return, or an error naming what was missing. */
export function onlyRow<Row>(rows: readonly Row[], missing: string): Row {
  const [row] = rows;

  if (row === undefined) throw new Error(missing);

  return row;
}

/** Every empty cell of the grid the domain leaves, the best `limit` ranked by how many occupied cells touch them. */
export function rankEmptyCells(
  { axes, points }: ReducedSubspace,
  bins: number,
  limit: number,
): CellRanking {
  const binned = binAxes(axes, bins);
  const occupied = new Map<string, readonly number[]>();

  for (const { coordinates } of points) {
    const indices = binned.map((axis, index) =>
      binIndex(Number(coordinates[index]), axis),
    );

    occupied.set(indices.join(","), indices);
  }

  const touching = countTouching(binned, [...occupied.values()], occupied);
  const empty = [...gridOf(binned)]
    .filter((indices) => !occupied.has(indices.join(",")))
    .map((indices) => ({
      indices,
      // Bin indices are single digits, so text order is numeric order.
      key: indices.join(""),
      touching: touching.get(indices.join(",")) ?? 0,
    }))
    .toSorted((a, b) => b.touching - a.touching || (a.key < b.key ? -1 : 1));
  const cells = binned.reduce((total, { bins: count }) => total * count, 1);
  const grid = { cells, occupied: occupied.size };

  return {
    axes: binned,
    cells,
    empty: empty.length,
    occupied: occupied.size,
    ranked: empty
      .slice(0, limit)
      .map(({ indices, touching: count }, index): RankedCell => ({
        cell: {
          bounds: boundsOf(binned, indices),
          grid,
          neighbors: nearestPoints(binned, indices, points),
        },
        form: cellLabel(binned, indices),
        occupiedNeighbors: count,
        rank: index + 1,
      })),
  };
}

// 🔏 Private Functions

/** One bound per axis: the bin's edges, the last bin ending at the maximum. */
function boundsOf(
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

/** How many occupied cells touch each unoccupied cell the grid holds, corners included. */
function countTouching(
  axes: readonly BinnedAxis[],
  cells: readonly (readonly number[])[],
  occupied: ReadonlyMap<string, readonly number[]>,
): Map<string, number> {
  const touching = new Map<string, number>();
  const offsets = [...offsetsOf(axes.length)];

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

/** Every cell of the grid as zero-based bin indices, the last axis varying fastest. */
function* gridOf(axes: readonly BinnedAxis[]): Generator<number[]> {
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

/** The domain senses nearest the cell's centre, nearest first, ties by sense id. */
function nearestPoints(
  axes: readonly BinnedAxis[],
  indices: readonly number[],
  points: readonly ReducedPoint[],
): CellNeighbor[] {
  const centre = boundsOf(axes, indices).map(({ from, to }) => (from + to) / 2);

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

/** The ways to step to a touching cell: each of -1, 0 and 1 per axis, never none. */
function* offsetsOf(length: number): Generator<number[]> {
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
