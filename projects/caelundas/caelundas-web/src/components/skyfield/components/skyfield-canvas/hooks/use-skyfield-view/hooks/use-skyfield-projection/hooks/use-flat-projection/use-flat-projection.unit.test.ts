import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createSkyfieldFrame } from "../../../../../../../../../../../testing/browser/skyfield-scene";

import { useFlatProjection } from "./use-flat-projection";

import type { SkyfieldFrame } from "../../../../use-skyfield-view.types";

const {
  computeEllipseEdge,
  computeFlatView,
  computeRectangleEdge,
  crossesSeam,
  cutAtSeam,
  projectOntoCylinder,
  projectOntoEllipse,
  unprojectFromEllipse,
} = renderHook(() => useFlatProjection()).result.current;

const ELLIPSES = ["mollweide", "hammer"] as const;

/** Right ascension 6h in the middle, a pixel a radian. */
const PLANE: SkyfieldFrame = createSkyfieldFrame({
  origin: { x: 0, y: 0 },
  rotationDegrees: 90,
  scale: 2,
});

/** Where a longitude and a latitude fall, in radians: x to the left, y up. */
function place(
  projection: (typeof ELLIPSES)[number],
  longitude: number,
  latitude: number,
): readonly [number, number] {
  const [x = Number.NaN, y = Number.NaN] = projectOntoEllipse(
    { ...PLANE, projection },
    Float64Array.of(6 + longitude / 15, latitude),
  );

  return [-x, -y];
}

describe(useFlatProjection, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useFlatProjection());

    expect(result.current).toStrictEqual({
      computeEllipseEdge: expect.any(Function) as unknown,
      computeFlatView: expect.any(Function) as unknown,
      computeRectangleEdge: expect.any(Function) as unknown,
      crossesSeam: expect.any(Function) as unknown,
      cutAtSeam: expect.any(Function) as unknown,
      projectOntoCylinder: expect.any(Function) as unknown,
      projectOntoEllipse: expect.any(Function) as unknown,
      unprojectFromCylinder: expect.any(Function) as unknown,
      unprojectFromEllipse: expect.any(Function) as unknown,
    });
  });

  describe(projectOntoEllipse, () => {
    // Worked out apart from this code, for a sphere of radius 1.
    it.each([
      ["mollweide", 0, 0, 0, 0],
      ["mollweide", 90, 0, Math.SQRT2, 0],
      ["mollweide", -90, 0, -Math.SQRT2, 0],
      ["mollweide", 180, 0, 2 * Math.SQRT2, 0],
      ["mollweide", 0, 30, 0, 0.571_304],
      ["mollweide", 0, -60, 0, -1.078_177],
      ["mollweide", 90, 60, 0.915_169, 1.078_177],
      ["hammer", 0, 0, 0, 0],
      ["hammer", 90, 0, 1.530_734, 0],
      ["hammer", -90, 0, -1.530_734, 0],
      ["hammer", 180, 0, 2 * Math.SQRT2, 0],
      ["hammer", 0, 30, 0, 0.517_638],
      ["hammer", 0, -60, 0, -1],
      ["hammer", 90, 60, 0.859_533, 1.052_708],
    ] as const)(
      "puts a %s map's longitude %d, latitude %d at %d, %d",
      (projection, longitude, latitude, x, y) => {
        const placed = place(projection, longitude, latitude);

        expect(placed[0]).toBeCloseTo(x, 5);
        expect(placed[1]).toBeCloseTo(y, 5);
      },
    );

    it.each(ELLIPSES)(
      "brings both poles of a %s map to a point, whatever the longitude",
      (projection) => {
        for (const longitude of [-170, 0, 65, 180]) {
          for (const sign of [1, -1]) {
            const [x, y] = place(projection, longitude, sign * 90);

            expect(x).toBeCloseTo(0, 7);
            expect(y).toBeCloseTo(sign * Math.SQRT2, 12);
          }
        }
      },
    );

    it("solves the Mollweide equation at every latitude", () => {
      const latitudes = [
        ...Array.from({ length: 1801 }, (_, index) => index / 10 - 90),
        ...Array.from({ length: 13 }, (_, index) => 90 - 10 ** -(index + 1)),
        ...Array.from({ length: 13 }, (_, index) => 10 ** -(index + 1) - 90),
      ];

      for (const latitude of latitudes) {
        const [x, y] = place("mollweide", 90, latitude);
        // The two together give the angle without either losing digits.
        const angle = Math.atan2(y, x);

        expect(
          Math.abs(
            2 * angle +
              Math.sin(2 * angle) -
              Math.PI * Math.sin((latitude * Math.PI) / 180),
          ),
        ).toBeLessThan(1e-12);
      }
    });
  });

  it("places the same points anew on another ellipse", () => {
    const coordinates = Float64Array.of(3, 40, 20, -65);
    const drawOn = (
      projection: (typeof ELLIPSES)[number],
      points: Float64Array,
    ): Float64Array => projectOntoEllipse({ ...PLANE, projection }, points);

    drawOn("mollweide", coordinates);

    expect(drawOn("hammer", coordinates)).toStrictEqual(
      drawOn("hammer", Float64Array.from(coordinates)),
    );
  });

  describe(unprojectFromEllipse, () => {
    it.each(ELLIPSES)("returns every point of a %s map", (projection) => {
      const frame = createSkyfieldFrame({
        projection,
        rotationDegrees: -211.5,
      });

      for (let index = 0; index <= 200; index += 1) {
        const hours = (index * 5.3) % 24;
        const degrees = 89 - index * 0.89;
        const [x = 0, y = 0] = projectOntoEllipse(
          frame,
          Float64Array.of(hours, degrees),
        );
        const found = unprojectFromEllipse(frame, { x, y });

        expect((((found?.[0] ?? 0) - hours + 36) % 24) - 12).toBeCloseTo(0, 7);
        expect(found?.[1]).toBeCloseTo(degrees, 7);
      }
    });

    it.each(ELLIPSES)(
      "finds the %s sky up to the ellipse and none past it",
      (projection) => {
        const frame = createSkyfieldFrame({ projection });
        const { halfHeight, halfWidth } = computeEllipseEdge(frame);

        for (let step = 0; step < 16; step += 1) {
          const angle = (step * Math.PI) / 8;
          const at = (share: number): readonly number[] | undefined =>
            unprojectFromEllipse(frame, {
              x: 400 + share * halfWidth * Math.cos(angle),
              y: 300 + share * halfHeight * Math.sin(angle),
            });

          expect(at(1)?.every((value) => Number.isFinite(value))).toBe(true);
          expect(at(1.001)).toBeUndefined();
        }

        // Its corners are off the map, though a rectangle would hold them.
        expect(
          unprojectFromEllipse(frame, {
            x: 400 + halfWidth * 0.9,
            y: 300 + halfHeight * 0.9,
          }),
        ).toBeUndefined();
      },
    );
  });

  describe(crossesSeam, () => {
    it.each(ELLIPSES)(
      "splits a %s line at the edge, at every height",
      (projection) => {
        const frame = { ...PLANE, projection, scale: 800 };
        const crosses = (
          from: readonly [number, number],
          to: readonly [number, number],
        ): boolean => {
          const [startX = 0, startY = 0, endX = 0, endY = 0] =
            projectOntoEllipse(
              frame,
              Float64Array.of(6 + from[0] / 15, from[1], 6 + to[0] / 15, to[1]),
            );

          return crossesSeam(
            frame,
            { x: startX, y: startY },
            { x: endX, y: endY },
          );
        };

        for (const latitude of [0, -40, 75, 88]) {
          expect(crosses([175, latitude], [-175, latitude])).toBe(true);
          expect(crosses([-175, latitude], [175, latitude + 1])).toBe(true);
          expect(crosses([-60, latitude], [60, latitude])).toBe(false);
          expect(crosses([20, latitude], [170, latitude])).toBe(false);
        }

        // Just under and just over half way round.
        expect(crosses([-100, 0], [72, 0])).toBe(false);
        expect(crosses([-100, 0], [88, 0])).toBe(true);
        // A line down from a pole stays on its own side.
        expect(crosses([170, 90], [170, 80])).toBe(false);
        expect(crosses([0, 90], [-170, 70])).toBe(false);
      },
    );
  });

  describe(computeEllipseEdge, () => {
    it.each(ELLIPSES)("is twice as wide as high on a %s map", (projection) => {
      expect(
        computeEllipseEdge(createSkyfieldFrame({ projection })),
      ).toStrictEqual({
        halfHeight: expect.closeTo(50 * Math.SQRT2, 9) as number,
        halfWidth: expect.closeTo(100 * Math.SQRT2, 9) as number,
        isRectangle: false,
      });
    });
  });

  describe(computeFlatView, () => {
    it("turns with the longitude and ignores the altitude", () => {
      const viewport = { height: 800, width: 1200 };
      const settings = {
        pole: "north",
        projection: "hammer",
        siderealDegrees: 120,
        standardParallelDegrees: 0,
      } as const;
      const view = computeFlatView(
        { altitudeDegrees: 0, longitudeDegrees: -64, zoom: 2 },
        viewport,
        settings,
      );

      expect(view).toMatchObject({
        centerDeclinationDegrees: 0,
        origin: { x: 600, y: 400 },
        rotationDegrees: -130,
        zoom: 2,
      });
      expect(
        computeFlatView(
          { altitudeDegrees: 70, longitudeDegrees: -64, zoom: 2 },
          viewport,
          settings,
        ),
      ).toStrictEqual(view);
    });
  });

  describe(projectOntoCylinder, () => {
    it("answers x and y in turn, NaN where the sky is not drawn", () => {
      const places = projectOntoCylinder(
        createSkyfieldFrame({ projection: "mercator" }),
        Float64Array.of(12, 0, 12, 89.5),
      );

      expect([...places]).toStrictEqual([400, 300, Number.NaN, Number.NaN]);
    });
  });

  describe(cutAtSeam, () => {
    it.each(["equirectangular", ...ELLIPSES] as const)(
      "takes a line the shorter way round a %s map, out at one edge and in at the other",
      (projection) => {
        const frame = createSkyfieldFrame({ projection, scale: 200 });
        const { halfWidth } =
          projection === "equirectangular"
            ? computeRectangleEdge(frame)
            : computeEllipseEdge(frame);
        const from = { x: 400 - halfWidth * 0.9, y: 300 };
        const to = { x: 400 + halfWidth * 0.7, y: 300 };
        const cut = cutAtSeam(frame, from, to);

        expect(cut?.part).toBeCloseTo(0.25, 9);
        expect(cut?.leave.x).toBeCloseTo(400 - halfWidth, 9);
        expect(cut?.enter.x).toBeCloseTo(400 + halfWidth, 9);
        expect(cut?.leave.y).toBeCloseTo(300, 9);
        expect(cutAtSeam(frame, to, from)?.leave.x).toBeCloseTo(
          400 + halfWidth,
          9,
        );
        expect(cutAtSeam(frame, from, { x: 400, y: 300 })).toBeUndefined();
      },
    );

    it.each(["equirectangular", ...ELLIPSES] as const)(
      "cuts a line of 172 degrees on a %s map only while an end is past the edge",
      (projection) => {
        const project =
          projection === "equirectangular"
            ? projectOntoCylinder
            : projectOntoEllipse;
        const isCut = Array.from({ length: 360 }, (_, turn) => {
          const frame = createSkyfieldFrame({
            projection,
            rotationDegrees: turn + 0.5,
          });
          const [startX = 0, startY = 0, endX = 0, endY = 0] = project(
            frame,
            Float64Array.of(0, 4, 172 / 15, -3),
          );

          return (
            cutAtSeam(frame, { x: startX, y: startY }, { x: endX, y: endY }) !==
            undefined
          );
        });

        expect(isCut.filter(Boolean)).toHaveLength(172);
        expect(
          isCut.filter((cut, turn) => cut !== isCut.at(turn - 1)),
        ).toHaveLength(2);
      },
    );

    it("cuts at an ellipse's own edge for the height the line has there", () => {
      const frame = createSkyfieldFrame({ projection: "hammer", scale: 200 });
      const { halfHeight, halfWidth } = computeEllipseEdge(frame);
      const cut = cutAtSeam(
        frame,
        { x: 400 - halfWidth * 0.8, y: 300 - halfHeight / 2 },
        { x: 400 + halfWidth * 0.8, y: 300 - halfHeight / 2 },
      );

      expect(cut?.leave.x).toBeCloseTo(400 - halfWidth * Math.sqrt(0.75), 9);
      expect(cut?.enter.y).toBeCloseTo(300 - halfHeight / 2, 9);
    });
  });

  describe(computeRectangleEdge, () => {
    it("narrows with the standard parallel on an even grid alone", () => {
      const frame = createSkyfieldFrame({ standardParallelDegrees: 60 });

      expect(
        computeRectangleEdge({ ...frame, projection: "equirectangular" })
          .halfWidth,
      ).toBeCloseTo(25 * Math.PI, 9);
      expect(
        computeRectangleEdge({ ...frame, projection: "mercator" }).halfWidth,
      ).toBeCloseTo(50 * Math.PI, 9);
    });
  });
});
