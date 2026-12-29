import { beforeAll, describe, expect, it } from "vitest";

import { CodeModule, MatrixModule } from "@codebase/meanderaw-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { AttributeContextService } from "../../../attribute-context/attribute-context.service";
import { SubmatrixUtilitiesService } from "../../submatrix-utilities.service";

import { RectangleUtilitiesService } from "./rectangle-utilities.service";

import type {
  Code,
  CodeObject,
  Matrix,
  MatrixPoint,
  MatrixPointArm,
} from "@codebase/meanderaw-core";

/** A point carrying exactly the named arms. */
function point(...arms: MatrixPointArm[]): MatrixPoint {
  return {
    east: arms.includes("east"),
    north: arms.includes("north"),
    south: arms.includes("south"),
    west: arms.includes("west"),
  };
}

describe(RectangleUtilitiesService, () => {
  let contextService: AttributeContextService;
  let service: RectangleUtilitiesService;

  /** Counts every isolated rectangle, whatever its proportions. */
  function countAny(matrix: Matrix): number {
    return service.countIsolatedRectangles(matrix, () => true);
  }

  /** Every evaluator's value for a Code, by key. */
  function measured(code: Code | CodeObject): Record<string, number> {
    const context = contextService.create(code);

    return Object.fromEntries(
      service.evaluators.map(({ compute, metadata }) => [
        metadata.key,
        compute(context),
      ]),
    );
  }

  beforeAll(async () => {
    const built = await buildTestingModule(RectangleUtilitiesService, {
      imports: [CodeModule, MatrixModule],
      providers: [AttributeContextService, SubmatrixUtilitiesService],
    });

    contextService = await built.module.resolve(AttributeContextService);
    service = built.instance;
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(RectangleUtilitiesService, {
      mocks: [SubmatrixUtilitiesService],
    });

    expect(instance).toBeInstanceOf(RectangleUtilitiesService);
  });

  describe("evaluators", () => {
    it.each([
      {
        code: "04x02y6350a390",
        horizontal: 1,
        shape: "the smallest ring wider than tall",
        vertical: 0,
      },
      {
        code: "05x03y63350c00c0a3390",
        horizontal: 1,
        shape: "a larger ring wider than tall",
        vertical: 0,
      },
      {
        code: "04x02y3506390a",
        horizontal: 1,
        shape: "a wide ring that crosses the tile's seam",
        vertical: 0,
      },
      {
        code: "03x03y650cc0a90",
        horizontal: 0,
        shape: "the smallest ring taller than wide",
        vertical: 1,
      },
      {
        code: "04x04y6350c0c0c0c0a390",
        horizontal: 0,
        shape: "a larger ring taller than wide",
        vertical: 1,
      },
      {
        code: "03x03y506c0c90a",
        horizontal: 0,
        shape: "a tall ring that crosses the tile's seam",
        vertical: 1,
      },
      { code: "03x02y650a90", horizontal: 0, shape: "a square", vertical: 0 },
      {
        code: "04x02y6750ab90",
        horizontal: 0,
        shape: "a wide ring that is divided",
        vertical: 0,
      },
      {
        code: "05x02y63710a3900",
        horizontal: 0,
        shape: "a wide ring that is branched",
        vertical: 0,
      },
      {
        code: "03x03y650ed0a90",
        horizontal: 0,
        shape: "a tall ring that is divided",
        vertical: 0,
      },
      {
        code: "03x03y650ce1a90",
        horizontal: 0,
        shape: "a tall ring that is branched",
        vertical: 0,
      },
    ])("counts $shape", ({ code, horizontal, vertical }) => {
      expect(measured(code)).toStrictEqual({
        horizontalRectangleCount: horizontal,
        verticalRectangleCount: vertical,
      });
    });
  });

  describe("countIsolatedRectangles", () => {
    const box: Matrix = [
      [point("south", "east"), point("east", "west"), point("south", "west")],
      [point("north", "east"), point("east", "west"), point("north", "west")],
    ];

    it("measures a ring's width and height in edges", () => {
      const sizes: string[] = [];

      service.countIsolatedRectangles(box, (width, height) => {
        sizes.push(`${String(width)}x${String(height)}`);

        return true;
      });

      expect(sizes).toStrictEqual(["2x1"]);
    });

    it("finds nothing in an empty matrix", () => {
      expect(countAny([])).toBe(0);
    });

    it("refuses a ring whose far side never closes", () => {
      const open: Matrix = [
        [point("south", "east"), point("east", "west"), point("east", "west")],
        [point("north", "east"), point("east", "west"), point("east", "west")],
      ];

      expect(countAny(open)).toBe(0);
    });

    it("refuses a ring whose bottom edge is broken", () => {
      const broken: Matrix = [
        [point("south", "east"), point("east", "west"), point("south", "west")],
        [point("north", "east"), point(), point("north", "west")],
      ];

      expect(countAny(broken)).toBe(0);
    });

    it("counts a ring exactly columns - 1 edges wide (03x02y635a39)", () => {
      // box is 3 columns wide with a 2-edge-wide ring — the widest a ring can
      // be without overlapping its own repeat across the tile's seam.
      expect(countAny(box)).toBe(1);
    });

    it("finds nothing in a matrix with a single row (03x01y210)", () => {
      const oneRow: Matrix = [[point("east"), point("west"), point()]];

      expect(countAny(oneRow)).toBe(0);
    });

    it("finds nothing in a matrix with a single column (01x03y4c8)", () => {
      const oneColumn: Matrix = [
        [point("south")],
        [point("north", "south")],
        [point("north")],
      ];

      expect(countAny(oneColumn)).toBe(0);
    });
  });
});
