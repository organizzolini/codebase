import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createSkyfieldFrame } from "../../../../../../../../../../../testing/browser/skyfield-scene";
import { SKYFIELD_PROJECTION_NAMES } from "../../../../../../../../hooks/use-skyfield/projection-names.constants";
import { useSkyfieldProjection } from "../../use-skyfield-projection";

import { useSkyfieldBlend } from "./use-skyfield-blend";

import type { SkyfieldProjectionName } from "../../../../../../../../hooks/use-skyfield/skyfield.types";
import type {
  ScreenPoint,
  SkyfieldFrame,
  SkyPoint,
} from "../../../../use-skyfield-view.types";

const { blendFrames } = renderHook(() => useSkyfieldBlend()).result.current;
// The maps the hook above is handed.
const {
  computeBackdropView,
  computeCameraView,
  computeMapEdge,
  cutAtSeam,
  projectCurve,
  projectSkyPoint,
} = renderHook(() => useSkyfieldProjection()).result.current;

const VIEWPORT = { height: 800, width: 1200 };
const CAMERA = { altitudeDegrees: 45, longitudeDegrees: -74, zoom: 1 };
const PAIRS = SKYFIELD_PROJECTION_NAMES.flatMap((from) =>
  SKYFIELD_PROJECTION_NAMES.filter((to) => to !== from).map(
    (to) => [from, to] as const,
  ),
);
const DOME = createSkyfieldFrame();
const GLOBE = createSkyfieldFrame({
  outerPolarDegrees: 90,
  projection: "orthographic",
});
const GRID = createSkyfieldFrame({ projection: "equirectangular" });

/** The view some of the way from one to another. */
function glide(
  from: SkyfieldFrame,
  to: SkyfieldFrame,
  progress: number,
): SkyfieldFrame {
  return blendFrames({ from, progress, startedAt: 0, turnDegrees: 0 }, to);
}

/** The layouts' views on a map: the Skyfield layout's, then the backdrop's. */
function viewsOn(projection: SkyfieldProjectionName): SkyfieldFrame[] {
  const settings = {
    pole: "north",
    projection,
    siderealDegrees: 60,
    standardParallelDegrees: 0,
    verticalFieldOfViewDegrees: 90,
  } as const;

  return [
    computeCameraView(CAMERA, VIEWPORT, settings),
    computeBackdropView(settings, VIEWPORT),
  ];
}

describe(useSkyfieldBlend, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useSkyfieldBlend());

    expect(result.current).toStrictEqual({
      blendFrames: expect.any(Function) as unknown,
      blendMap: expect.any(Function) as unknown,
    });
  });

  it.each(PAIRS)(
    "leaves %s and reaches %s without a jump, in every layout",
    (first, second) => {
      // Across the sky, half of it past the rim of a globe.
      const points: SkyPoint[] = [
        [2, 80],
        [7, 30],
        [13, -5],
        [16, -50],
        [23, -85],
      ];

      for (const from of viewsOn(first)) {
        for (const to of viewsOn(second)) {
          for (const point of points) {
            expect(projectSkyPoint(glide(from, to, 0), point)).toStrictEqual(
              projectSkyPoint(from, point),
            );
            expect(projectSkyPoint(glide(from, to, 1), point)).toStrictEqual(
              projectSkyPoint(to, point),
            );
          }
        }
      }
    },
  );

  it("moves a place both maps draw straight from one to the other", () => {
    const point: SkyPoint = [3, 40];
    const from = projectSkyPoint(DOME, point);
    const to = projectSkyPoint(GRID, point);
    const half = projectSkyPoint(glide(DOME, GRID, 0.5), point);

    expect(half?.x).toBeCloseTo(((from?.x ?? 0) + (to?.x ?? 0)) / 2, 9);
    expect(half?.y).toBeCloseTo(((from?.y ?? 0) + (to?.y ?? 0)) / 2, 9);
  });

  it("zooms evenly between maps", () => {
    const near = createSkyfieldFrame({ ...GRID, zoom: 4 });

    expect(glide(DOME, near, 0.5).zoom).toBeCloseTo(2, 9);
  });

  it("brings in the sky a globe lacks from its rim, nearest first", () => {
    const isDrawn = (declination: number, progress: number): boolean =>
      projectSkyPoint(glide(GLOBE, GRID, progress), [6, declination]) !==
      undefined;

    // Eased, a fifth of the way counts for a tenth.
    expect([isDrawn(-5, 0.2), isDrawn(-45, 0.2)]).toStrictEqual([true, false]);
    expect([isDrawn(-45, 0.6), isDrawn(-85, 0.6)]).toStrictEqual([true, false]);
    expect(isDrawn(-85, 0.95)).toBe(true);

    const edge = projectSkyPoint(GLOBE, [6, 0]);
    const entering = projectSkyPoint(glide(GLOBE, GRID, 0.05), [6, -0.5]);

    expect(entering?.x).toBeCloseTo(edge?.x ?? 0, -1);
    expect(entering?.y).toBeCloseTo(edge?.y ?? 0, -1);
  });

  it("carries on from the middle of a glide that another map interrupts", () => {
    const blended = glide(GLOBE, GRID, 0.4);
    const next = createSkyfieldFrame({ projection: "hammer" });

    for (const point of [
      [6, 30],
      [14, -20],
      [20, -80],
    ] as const) {
      const before = projectSkyPoint(blended, point);
      const after = projectSkyPoint(glide(blended, next, 0), point);

      expect(after).toStrictEqual(before);
      expect(projectSkyPoint(glide(blended, next, 1), point)).toStrictEqual(
        projectSkyPoint(next, point),
      );
      // Back to the map it was leaving, which it is still partly on.
      expect(projectSkyPoint(glide(blended, GRID, 0), point)).toStrictEqual(
        before,
      );
    }
  });

  it("carries each map once, without a jump, however often it is interrupted", () => {
    const point: SkyPoint = [9, 30];
    let view = glide(DOME, GRID, 0.3);

    for (let step = 1; step <= 40; step += 1) {
      const next = createSkyfieldFrame({ ...GRID, rotationDegrees: step * 30 });

      expect(projectSkyPoint(glide(view, next, 0), point)).toStrictEqual(
        projectSkyPoint(view, point),
      );

      view = glide(view, next, 0.14);

      expect(view.maps).toHaveLength(2);
    }

    const last = projectSkyPoint(glide(view, GRID, 1), point);
    const goal = projectSkyPoint(GRID, point);

    expect(last?.x).toBeCloseTo(goal?.x ?? 0, 6);
    expect(last?.y).toBeCloseTo(goal?.y ?? 0, 6);
  });

  it.each(SKYFIELD_PROJECTION_NAMES.filter((name) => name !== "stereographic"))(
    "carries on from a glide between %s and a dome that a new layout interrupts",
    (name) => {
      const [dome, backdrop] = viewsOn("stereographic");
      const [other] = viewsOn(name);

      if (!dome || !backdrop || !other) {
        throw new Error("Expected a view for each layout");
      }

      for (const view of [glide(other, dome, 0.3), glide(dome, other, 0.3)]) {
        // The last is past where the Skyfield layout's dome ends.
        for (const point of [
          [7, 30],
          [13, -20],
          [16, -60],
        ] as const) {
          const before = projectSkyPoint(view, point);
          const after = projectSkyPoint(glide(view, backdrop, 0), point);

          // Not drawn yet stays so: neither has a place.
          expect(after?.x ?? 0).toBeCloseTo(before?.x ?? 0, 6);
          expect(after?.y ?? 0).toBeCloseTo(before?.y ?? 0, 6);
        }
      }
    },
  );

  describe(projectCurve, () => {
    // Right ascension 12h in the middle, so 0h is at the edges.
    const line = Float64Array.of(22, 10, 23, 10, 1, 10, 2, 10);
    const gapAt = (frame: SkyfieldFrame): number => {
      const [first = [], second = []] = projectCurve(frame, line);
      const [leave, enter] = [first.at(-1), second[0]];

      return Math.hypot(
        (enter?.x ?? 0) - (leave?.x ?? 0),
        (enter?.y ?? 0) - (leave?.y ?? 0),
      );
    };

    it("cuts a curve at the side edges of any map", () => {
      const lengths = (frame: SkyfieldFrame): number[] =>
        projectCurve(frame, line).map((run) => run.length);

      expect(lengths(DOME)).toStrictEqual([4]);
      expect(lengths(GRID)).toStrictEqual([3, 3]);
      expect(lengths(glide(DOME, GRID, 0.5))).toStrictEqual([3, 3]);
      expect(lengths(glide(GRID, DOME, 0.5))).toStrictEqual([3, 3]);
    });

    it("opens the gap from nothing and closes it to nothing", () => {
      expect(gapAt(glide(DOME, GRID, 0.01))).toBeLessThan(1);
      expect(gapAt(glide(DOME, GRID, 0.5))).toBeCloseTo(50 * Math.PI, 6);
      expect(gapAt(glide(GRID, DOME, 0.99))).toBeLessThan(1);
    });
  });

  describe(cutAtSeam, () => {
    const ends = [
      [23, 0],
      [3, 0],
    ] as const;

    it("opens a gap in a line from nothing to the whole map's width", () => {
      const gapAt = (progress: number): number => {
        const cut = cutAtSeam(glide(DOME, GRID, progress), ...ends);

        return Math.hypot(
          (cut?.enter.x ?? 0) - (cut?.leave.x ?? 0),
          (cut?.enter.y ?? 0) - (cut?.leave.y ?? 0),
        );
      };

      expect(gapAt(0.01)).toBeLessThan(1);
      expect(gapAt(0.5)).toBeCloseTo(50 * Math.PI, 6);
      expect(gapAt(1)).toBeCloseTo(100 * Math.PI, 6);
    });

    it("leaves a line neither map cuts whole", () => {
      expect(
        cutAtSeam(glide(DOME, GRID, 0.5), [9, 0], [15, 0]),
      ).toBeUndefined();
    });
  });

  describe(computeMapEdge, () => {
    const farthest = (outline: readonly ScreenPoint[]): number[] => [
      Math.max(...outline.map(({ x }) => x)) - 400,
      Math.max(...outline.map(({ y }) => y)) - 300,
      // Toward a corner.
      Math.max(...outline.map(({ x, y }) => x + y)) - 700,
    ];

    it("draws the outline from a circle to a rectangle", () => {
      const radius = computeMapEdge(DOME).halfWidth;
      const [left, bottom] = [50 * Math.PI, 25 * Math.PI];
      const first = computeMapEdge(glide(DOME, GRID, 0)).outline ?? [];
      const last = computeMapEdge(glide(DOME, GRID, 1)).outline ?? [];

      for (const [found, expected] of [
        [farthest(first), [radius, radius, radius * Math.SQRT2]],
        [farthest(last), [left, bottom, left + bottom]],
      ] as const) {
        for (const [index, value] of expected.entries()) {
          expect(found[index]).toBeCloseTo(value, 6);
        }
      }
    });

    it("has no outline off a glide", () => {
      expect(computeMapEdge(GRID)).not.toHaveProperty("outline");
    });
  });
});
