import { beforeAll, describe, expect, it } from "vitest";

import { DataSource } from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { ReduceDomainService } from "./modules/reduce-domain/reduce-domain.service";
import { SurveySemanticService } from "./survey-semantic.service";

import type {
  ReducedAxis,
  ReducedPoint,
  ReducedSubspace,
} from "./modules/reduce-domain/reduce-domain.types";

/** An axis with the extremes the reduction found and the rest filled in. */
function axis(name: string, minimum: number, maximum: number): ReducedAxis {
  return {
    maximum,
    mean: 0,
    minimum,
    name,
    negative: [],
    negativeCoordinate: -1,
    poleDistance: 1,
    positive: [],
    positiveCoordinate: 1,
    spread: 1,
  };
}

/** A point at these coordinates, named by its sense id. */
function point(senseId: string, ...coordinates: number[]): ReducedPoint {
  return {
    coordinates,
    gloss: "gloss",
    lemma: `lemma-${senseId}`,
    partOfSpeech: "noun",
    senseId,
  };
}

/** Four poles and four interior senses on two axes. */
const SQUARE: ReducedSubspace = {
  axes: [axis("first", -1, 1), axis("second", -1, 1)],
  points: [
    point("pole-east", 1, 0),
    point("pole-west", -1, 0),
    point("pole-north", 0, 1),
    point("pole-south", 0, -1),
    point("a", 0.6, 0.6),
    point("b", -0.6, -0.6),
    point("c", -0.6, 0.6),
    point("d", 0.3, -0.3),
  ],
};

describe(SurveySemanticService, () => {
  let service: SurveySemanticService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(SurveySemanticService, {
      mocks: [DataSource, ReduceDomainService],
    }));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SurveySemanticService, {
      mocks: [DataSource, ReduceDomainService],
    });

    expect(instance).toBeInstanceOf(SurveySemanticService);
  });

  describe("survey semantic utilities", () => {
    describe("binIndex", () => {
      const four = { bins: 4, maximum: 1, minimum: -1 };

      it("puts the minimum in the first bin and the maximum in the last", () => {
        expect(service.binIndex(-1, four)).toBe(0);
        expect(service.binIndex(1, four)).toBe(3);
      });

      it("puts a point on an inner edge in the upper bin", () => {
        expect(service.binIndex(-0.5, four)).toBe(1);
        expect(service.binIndex(0, four)).toBe(2);
        expect(service.binIndex(0.5, four)).toBe(3);
      });

      it("keeps a point just off an edge by float noise on the edge, and one clearly below in the lower bin", () => {
        expect(service.binIndex(0.5 - 1e-12, four)).toBe(3);
        expect(service.binIndex(0.5 - 1e-3, four)).toBe(2);
      });

      it("clamps a coordinate outside the extremes into the end bins", () => {
        expect(service.binIndex(-2, four)).toBe(0);
        expect(service.binIndex(2, four)).toBe(3);
      });

      it("is the only bin for an axis with no width", () => {
        expect(
          service.binIndex(0.3, { bins: 1, maximum: 0.3, minimum: 0.3 }),
        ).toBe(0);
      });
    });

    describe("binAxes", () => {
      it("cuts each axis into the bins asked, and an axis with no width into one", () => {
        expect(
          service
            .binAxes([axis("wide", -1, 1), axis("flat", 0.3, 0.3)], 5)
            .map(({ bins, name }) => [name, bins]),
        ).toStrictEqual([
          ["wide", 5],
          ["flat", 1],
        ]);
      });
    });

    describe("cellLabel", () => {
      it("names each axis with its one-based bin out of its bins", () => {
        expect(
          service.cellLabel(
            service.binAxes([axis("size", 0, 1), axis("heat", 0, 1)], 5),
            [2, 0],
          ),
        ).toBe("size:3/5 | heat:1/5");
      });
    });

    describe("onlyRow", () => {
      it("returns the first row, and names what is missing when there is none", () => {
        expect(service.onlyRow([{ id: "a" }], "none")).toStrictEqual({
          id: "a",
        });
        expect(() =>
          service.onlyRow([], "The statement returned no row"),
        ).toThrow("The statement returned no row");
      });
    });

    describe("rankEmptyCells", () => {
      it("counts the grid, the occupied cells and the empty ones", () => {
        const ranking = service.rankEmptyCells(SQUARE, 4, 100);

        expect([ranking.cells, ranking.occupied, ranking.empty]).toStrictEqual([
          16, 8, 8,
        ]);
        expect(ranking.ranked.map(({ form }) => form)).toHaveLength(8);
      });

      it("ranks empty cells by occupied cells touching them, then by bins in axis order", () => {
        const ranking = service.rankEmptyCells(SQUARE, 4, 100);

        expect(
          ranking.ranked.map(({ form, occupiedNeighbors, rank }) => [
            rank,
            form,
            occupiedNeighbors,
          ]),
        ).toStrictEqual([
          [1, "first:2/4 | second:2/4", 4],
          [2, "first:2/4 | second:3/4", 4],
          [3, "first:3/4 | second:3/4", 4],
          [4, "first:2/4 | second:1/4", 3],
          [5, "first:2/4 | second:4/4", 3],
          [6, "first:4/4 | second:2/4", 3],
          [7, "first:1/4 | second:2/4", 2],
          [8, "first:4/4 | second:1/4", 2],
        ]);
      });

      it("keeps the best cells when the limit cuts the list, and the whole list when it does not", () => {
        expect(
          service.rankEmptyCells(SQUARE, 4, 5).ranked.map(({ rank }) => rank),
        ).toStrictEqual([1, 2, 3, 4, 5]);
        expect(service.rankEmptyCells(SQUARE, 4, 5).empty).toBe(8);
        expect(service.rankEmptyCells(SQUARE, 4, 50).ranked).toHaveLength(8);
      });

      it("records the bounds of each bin, the last ending exactly at the maximum", () => {
        const [first] = service.rankEmptyCells(SQUARE, 4, 1).ranked;
        const [last] = service.rankEmptyCells(SQUARE, 4, 8).ranked.slice(-1);

        expect(first?.cell.bounds).toStrictEqual([
          { axis: "first", bin: 2, bins: 4, from: -0.5, to: 0 },
          { axis: "second", bin: 2, bins: 4, from: -0.5, to: 0 },
        ]);
        expect(last?.cell.bounds[0]).toStrictEqual({
          axis: "first",
          bin: 4,
          bins: 4,
          from: 0.5,
          to: 1,
        });
        expect(first?.cell.grid).toStrictEqual({ cells: 16, occupied: 8 });
      });

      it("keeps the nearest senses of a cell by distance from its centre, ties by sense id", () => {
        const [first] = service.rankEmptyCells(SQUARE, 4, 1).ranked;

        expect(
          first?.cell.neighbors.map(({ senseId }) => senseId),
        ).toStrictEqual(["b", "d", "pole-south"]);
        expect(first?.cell.neighbors[0]?.distance).toBeCloseTo(0.495, 3);
        expect(first?.cell.neighbors[1]?.distance).toBeCloseTo(0.552, 3);
        expect(first?.cell.neighbors[0]).toMatchObject({
          lemma: "lemma-b",
          partOfSpeech: "noun",
        });
      });

      it("touches across every axis, corners included, and breaks ties by position", () => {
        const cube: ReducedSubspace = {
          axes: [axis("x", 0, 1), axis("y", 0, 1), axis("z", 0, 1)],
          points: [point("low", 0, 0, 0), point("high", 1, 1, 1)],
        };
        const ranking = service.rankEmptyCells(cube, 3, 3);

        expect([ranking.cells, ranking.occupied, ranking.empty]).toStrictEqual([
          27, 2, 25,
        ]);
        expect(
          ranking.ranked.map(({ form, occupiedNeighbors }) => [
            form,
            occupiedNeighbors,
          ]),
        ).toStrictEqual([
          ["x:2/3 | y:2/3 | z:2/3", 2],
          ["x:1/3 | y:1/3 | z:2/3", 1],
          ["x:1/3 | y:2/3 | z:1/3", 1],
        ]);
      });

      it("lists cells no occupied cell touches last, in position order", () => {
        const cube: ReducedSubspace = {
          axes: [axis("x", 0, 1), axis("y", 0, 1), axis("z", 0, 1)],
          points: [point("low", 0, 0, 0), point("high", 1, 1, 1)],
        };
        const tail = service.rankEmptyCells(cube, 3, 25).ranked.slice(-2);

        expect(tail.map(({ form }) => form)).toStrictEqual([
          "x:3/3 | y:2/3 | z:1/3",
          "x:3/3 | y:3/3 | z:1/3",
        ]);
        expect(
          tail.map(({ occupiedNeighbors }) => occupiedNeighbors),
        ).toStrictEqual([0, 0]);
      });

      it("treats an axis with no width as one bin, so only the other axes have gaps", () => {
        const line: ReducedSubspace = {
          axes: [axis("long", 0, 1), axis("flat", 0.3, 0.3)],
          points: [point("start", 0, 0.3), point("end", 1, 0.3)],
        };
        const ranking = service.rankEmptyCells(line, 4, 10);

        expect([ranking.cells, ranking.occupied, ranking.empty]).toStrictEqual([
          4, 2, 2,
        ]);
        expect(ranking.ranked.map(({ form }) => form)).toStrictEqual([
          "long:2/4 | flat:1/1",
          "long:3/4 | flat:1/1",
        ]);
      });

      it("finds no empty cell when one sense is the whole domain", () => {
        const ranking = service.rankEmptyCells(
          {
            axes: [axis("a", 0.2, 0.2), axis("b", -0.4, -0.4)],
            points: [point("only", 0.2, -0.4)],
          },
          5,
          10,
        );

        expect([ranking.cells, ranking.occupied, ranking.empty]).toStrictEqual([
          1, 1, 0,
        ]);
        expect(ranking.ranked).toStrictEqual([]);
      });
    });
  });
});
