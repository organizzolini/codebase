import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { buildTile } from "../../../testing/tiles";

import { TileService } from "./tile.service";

import type { Directions } from "./tile.types";

// 🔧 Configuration

/** All four direction bits clear, for cases to set. */
const BARE: Directions = {
  east: false,
  north: false,
  south: false,
  west: false,
};

// 🧪 Tests

describe(TileService, () => {
  let service: TileService;

  beforeAll(async () => {
    const built = await buildTestingModule(TileService);

    service = built.instance;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(TileService);

    expect(instance).toBeInstanceOf(TileService);
  });

  describe("build", () => {
    it("gives the point an edge reaches the matching bit, so a pair of neighbors agree", () => {
      const tile = buildTile(["e.", "..", ".."]);

      expect(tile.points[0]?.[0]).toStrictEqual({ ...BARE, east: true });
      expect(tile.points[0]?.[1]).toStrictEqual({ ...BARE, west: true });
    });

    it("gives the point below a southward edge its north bit", () => {
      const tile = buildTile(["s", ".", "."]);

      expect(tile.points[0]?.[0]).toStrictEqual({ ...BARE, south: true });
      expect(tile.points[1]?.[0]).toStrictEqual({ ...BARE, north: true });
    });

    it("wraps an eastward edge on the last column into the first, which is what makes a tile tile", () => {
      const tile = buildTile([".e", ".."]);

      expect(tile.points[0]?.[1]?.east).toBe(true);
      expect(tile.points[0]?.[0]?.west).toBe(true);
    });

    it("sets east and west together at one column, where the edge wraps onto its own point", () => {
      const tile = buildTile(["e", "."]);

      expect(tile.points[0]?.[0]).toStrictEqual({
        ...BARE,
        east: true,
        west: true,
      });
    });

    it("leaves the first row carrying no north and the last carrying no south, since the cap ticks are not tile points", () => {
      const tile = buildTile(["s", "s", "s"]);

      expect(tile.points[0]?.[0]?.north).toBe(false);
      expect(tile.points[2]?.[0]?.south).toBe(false);
    });

    it("gives a tile the same number of rows as strings passed", () => {
      expect(buildTile([".", ".", ".", "."])).toMatchObject({
        columns: 1,
        rows: 4,
      });
    });
  });

  describe("edges", () => {
    it("holds each edge once, at the point that owns it", () => {
      expect(service.edges(buildTile(["e.", ".s", ".."]))).toStrictEqual({
        horizontal: [
          [true, false],
          [false, false],
          [false, false],
        ],
        vertical: [
          [false, false],
          [false, true],
        ],
      });
    });

    it("round-trips a tile through its own edges unchanged", () => {
      const tile = buildTile(["b.", ".s", "e."]);

      expect(
        service.build({ columns: 2, rows: 3 }, service.edges(tile)),
      ).toStrictEqual(tile);
    });

    it("handles sparse edges when building a tile", () => {
      const built = service.build(
        { columns: 1, rows: 2 },
        { horizontal: [], vertical: [] },
      );

      expect(built.points[0]?.[0]).toStrictEqual(BARE);
      expect(built.points[1]?.[0]).toStrictEqual(BARE);
    });
  });

  describe("blankEdges and mark", () => {
    it("starts every edge unset, one grid per direction", () => {
      expect(service.blankEdges({ columns: 2, rows: 3 })).toStrictEqual({
        horizontal: [
          [false, false],
          [false, false],
          [false, false],
        ],
        vertical: [
          [false, false],
          [false, false],
        ],
      });
    });

    it("ignores a row the grid does not have, so a caller may walk past the last one", () => {
      const edges = service.blankEdges({ columns: 1, rows: 2 });

      expect(() => service.mark(edges.vertical, 5, 0)).not.toThrow();
      expect(edges.vertical).toStrictEqual([[false]]);
    });
  });
});
