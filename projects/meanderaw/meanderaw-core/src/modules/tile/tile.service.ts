import { Injectable } from "@nestjs/common";

import type { Edges, EdgesDraft, Tile, TileShape } from "./tile.types";

/**
 * Converts a `mosaic` tile between its two faces, edges and directions.
 *
 * {@link Edges} holds each degree of freedom once; {@link Directions} is what a point is read in.
 * {@link build} and {@link edges} convert between them.
 */
@Injectable()
export class TileService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Whether the eastward edge leaving `(row, column)` is set, reading a row or column the tile does not have as unset. */
  private horizontal(edges: Edges, row: number, column: number): boolean {
    return edges.horizontal[row]?.[column] ?? false;
  }

  /** Whether the southward edge leaving `(row, column)` is set. The last interior row has none, so it reads as unset there. */
  private vertical(edges: Edges, row: number, column: number): boolean {
    return edges.vertical[row]?.[column] ?? false;
  }

  // 🌎 Public Methods

  /** A tile's worth of unset edges, ready to be marked one at a time and handed to {@link build}. */
  blankEdges(shape: TileShape): EdgesDraft {
    const { columns, rows } = shape;
    const grid = (rowCount: number): boolean[][] =>
      Array.from({ length: Math.max(rowCount, 0) }, () =>
        Array.from({ length: columns }, () => false),
      );

    return { horizontal: grid(rows), vertical: grid(rows - 1) };
  }

  /**
   * The tile a set of edges draws, each point's four bits derived from its
   * neighbors' edges.
   */
  build(shape: TileShape, edges: Edges): Tile {
    const { columns, rows } = shape;

    return {
      columns,
      points: Array.from({ length: rows }, (_row, row) =>
        Array.from({ length: columns }, (_column, column) => ({
          east: this.horizontal(edges, row, column),
          north: row > 0 && this.vertical(edges, row - 1, column),
          south: this.vertical(edges, row, column),
          west: this.horizontal(edges, row, (column - 1 + columns) % columns),
        })),
      ),
      rows,
    };
  }

  /** A tile's edges, each held once, at the point that owns it. */
  edges(tile: Tile): Edges {
    return {
      horizontal: tile.points.map((row) => row.map(({ east }) => east)),
      vertical: tile.points
        .slice(0, -1)
        .map((row) => row.map(({ south }) => south)),
    };
  }

  /** Sets one edge of a draft, ignoring rows the draft lacks, so a caller can walk past the last row. */
  mark(grid: readonly boolean[][], row: number, column: number): void {
    const targetRow = grid[row];

    if (targetRow !== undefined) {
      targetRow[column] = true;
    }
  }
}
