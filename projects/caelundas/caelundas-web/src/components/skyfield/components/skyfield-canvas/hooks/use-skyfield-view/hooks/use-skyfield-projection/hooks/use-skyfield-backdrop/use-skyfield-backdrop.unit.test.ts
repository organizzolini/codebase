import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useSkyfieldProjection } from "../../use-skyfield-projection";

import { useSkyfieldBackdrop } from "./use-skyfield-backdrop";

import type { SkyfieldProjectionName } from "../../../../../../../../hooks/use-skyfield/skyfield.types";
import type {
  ScreenPoint,
  SkyfieldFrame,
  SkyPoint,
  Viewport,
} from "../../../../use-skyfield-view.types";

const { computeBackdropView, computeTuningView, measurePixelsPerRadian } =
  renderHook(() => useSkyfieldBackdrop()).result.current;
const { computeMapEdge, projectSkyPoint, unprojectScreenPoint } = renderHook(
  () => useSkyfieldProjection(),
).result.current;

const DESKTOP = { height: 900, width: 1440 };
const PHONE = { height: 844, width: 390 };

const WHEELS = ["azimuthalEquidistant", "lambertEqualArea"] as const;
const AIMED = ["orthographic", "gnomonic"] as const;
const CYLINDERS = ["equirectangular", "mercator"] as const;
const ELLIPSES = ["mollweide", "hammer"] as const;
const STRAIGHT = [...AIMED, ...CYLINDERS, ...ELLIPSES] as const;
const ALL = ["stereographic", ...WHEELS, ...STRAIGHT] as const;

const TILT = (23.44 * Math.PI) / 180;

/** A backdrop's view. */
function draw(
  projection: SkyfieldProjectionName,
  settings: Partial<Parameters<typeof computeBackdropView>[0]> = {},
  viewport: Viewport = DESKTOP,
): SkyfieldFrame {
  return computeBackdropView(
    {
      pole: "north",
      projection,
      siderealDegrees: 40,
      standardParallelDegrees: 0,
      verticalFieldOfViewDegrees: 90,
      ...settings,
    },
    viewport,
  );
}

/** The ecliptic's point at a longitude. */
function onEcliptic(longitudeDegrees: number): SkyPoint {
  const longitude = (longitudeDegrees * Math.PI) / 180;
  const hours =
    (Math.atan2(Math.sin(longitude) * Math.cos(TILT), Math.cos(longitude)) *
      12) /
    Math.PI;

  return [
    (hours + 24) % 24,
    (Math.asin(Math.sin(longitude) * Math.sin(TILT)) * 180) / Math.PI,
  ];
}

/** The ecliptic's point that opens the backdrop: half a turn from the sidereal angle. */
function openingPoint(siderealDegrees: number): SkyPoint {
  const ascension = siderealDegrees + 180;

  return [
    (ascension / 15) % 24,
    (Math.atan(Math.tan(TILT) * Math.sin((ascension * Math.PI) / 180)) * 180) /
      Math.PI,
  ];
}

function place(frame: SkyfieldFrame, point: SkyPoint): ScreenPoint {
  const placed = projectSkyPoint(frame, point);

  if (placed === undefined) {
    throw new Error("off the sky");
  }

  return placed;
}

describe(useSkyfieldBackdrop, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useSkyfieldBackdrop());

    expect(result.current).toStrictEqual({
      computeBackdropView: expect.any(Function),
      computeTuningView: expect.any(Function),
      measurePixelsPerRadian: expect.any(Function),
    });
  });

  describe(computeBackdropView, () => {
    // Worked out by the close-up alone, before there were other maps.
    it.each([
      [0, 90, -1145.481_322_062_509_4, 1492.820_323_027_551],
      [75, 90, -1025.519_006_700_326_6, 895.821_094_903_934_3],
      [260, 45, -2418.357_939_068_885_6, 4241.686_626_650_138],
    ])(
      "keeps the stereographic close-up at %d degrees, %d tall, to the last digit",
      (siderealDegrees, verticalFieldOfViewDegrees, y, scale) => {
        for (const pole of ["north", "south"] as const) {
          expect(
            draw(
              "stereographic",
              { pole, siderealDegrees, verticalFieldOfViewDegrees },
              { height: 800, width: 1200 },
            ),
          ).toStrictEqual({
            aimDegrees: 0,
            center: { x: 600, y: 400 },
            centerDeclinationDegrees: 0,
            origin: { x: 600, y },
            outerPolarDegrees: 179,
            pole: "north",
            projection: "stereographic",
            rotationDegrees: -siderealDegrees,
            scale,
            standardParallelDegrees: 0,
            tiltDegrees: 0,
            viewport: { height: 800, width: 1200 },
            zoom: 1,
          });
        }
      },
    );

    it.each(STRAIGHT)(
      "runs the ecliptic straight across the middle of a %s map, opening where the stereographic does",
      (projection) => {
        for (const siderealDegrees of [0, 75, 190, 300]) {
          const frame = draw(projection, { siderealDegrees });
          const opening = place(frame, openingPoint(siderealDegrees));

          expect(opening.x).toBeCloseTo(720, 5);
          expect(opening.y).toBeCloseTo(450, 5);

          const { projection: _projection, ...middle } = frame;
          const longitude = 180 - middle.rotationDegrees;

          for (const along of [-50, -20, 35, 60]) {
            const { x, y } = place(frame, onEcliptic(longitude + along));

            expect(y).toBeCloseTo(450, 5);
            // East is to the left, as seen from inside the sky.
            expect(Math.sign(720 - x)).toBe(Math.sign(along));
          }

          // North of the ecliptic is up.
          const [hours, degrees] = openingPoint(siderealDegrees);

          expect(place(frame, [hours, degrees + 5]).y).toBeLessThan(450);
        }
      },
    );

    it.each(WHEELS)(
      "centers a %s wheel on the ecliptic's pole, the ecliptic a circle inside the window",
      (projection) => {
        for (const viewport of [DESKTOP, PHONE]) {
          for (const pole of ["north", "south"] as const) {
            const frame = draw(projection, { pole }, viewport);
            const middle = { x: viewport.width / 2, y: viewport.height / 2 };
            const center = place(
              frame,
              pole === "north" ? [18, 66.56] : [6, -66.56],
            );
            const opening = place(frame, openingPoint(40));

            expect(center.x).toBeCloseTo(middle.x, 3);
            expect(center.y).toBeCloseTo(middle.y, 3);
            expect(opening.x).toBeCloseTo(middle.x, 6);
            expect(opening.y).toBeGreaterThan(middle.y);

            for (let longitude = 0; longitude < 360; longitude += 30) {
              const { x, y } = place(frame, onEcliptic(longitude));

              expect(Math.hypot(x - middle.x, y - middle.y)).toBeCloseTo(
                0.38 * Math.min(viewport.height, viewport.width),
                6,
              );
            }
          }
        }
      },
    );

    it.each(CYLINDERS)(
      "covers the window with a %s map, whatever its shape or the zoom",
      (projection) => {
        for (const viewport of [DESKTOP, PHONE, { height: 300, width: 3000 }]) {
          for (const verticalFieldOfViewDegrees of [10, 90, 400]) {
            const { halfHeight, halfWidth } = computeMapEdge(
              draw(
                projection,
                { standardParallelDegrees: 60, verticalFieldOfViewDegrees },
                viewport,
              ),
            );

            expect(halfWidth).toBeGreaterThan(viewport.width / 2 - 1e-6);
            expect(halfHeight).toBeGreaterThan(viewport.height / 2 - 1e-6);
          }
        }
      },
    );

    it.each([
      ["equirectangular", 80, DESKTOP],
      ["equirectangular", 0, { height: 300, width: 3000 }],
      ["mercator", 0, { height: 300, width: 3000 }],
    ] as const)(
      "draws a %s map that only just covers the window closer from the first zoom in (parallel %d)",
      (projection, standardParallelDegrees, viewport) => {
        const scaleAt = (verticalFieldOfViewDegrees: number): number =>
          draw(
            projection,
            { standardParallelDegrees, verticalFieldOfViewDegrees },
            viewport,
          ).scale;

        expect(scaleAt(45)).toBeCloseTo(2 * scaleAt(90), 6);
        expect(scaleAt(180)).toBeCloseTo(scaleAt(90), 6);
      },
    );

    it.each(ELLIPSES)(
      "fits the whole %s sky in a wide window, and most of its height in a tall one",
      (projection) => {
        const wide = computeMapEdge(draw(projection));
        const tall = computeMapEdge(draw(projection, {}, PHONE));

        expect(2 * wide.halfWidth).toBeCloseTo(0.94 * 1440, 6);
        expect(2 * wide.halfHeight).toBeLessThan(900);
        expect(2 * tall.halfHeight).toBeCloseTo(0.45 * 844, 6);
      },
    );

    it.each(ALL)(
      "draws a %s map twice as close for half the field of view",
      (projection) => {
        const near = draw(projection, { verticalFieldOfViewDegrees: 20 });
        const nearer = draw(projection, { verticalFieldOfViewDegrees: 10 });

        // The stereographic edges are not quite even about its middle.
        expect(nearer.scale / near.scale).toBeCloseTo(2, 1);
      },
    );

    it.each(ALL)("finds again every point of a %s backdrop", (projection) => {
      const frame = draw(projection);
      const points = Array.from({ length: 200 }, (_, index): SkyPoint => [
        (index * 5.3) % 24,
        88 - index * 0.88,
      ]);
      const drawn = points.filter(
        (point) => projectSkyPoint(frame, point) !== undefined,
      );
      const misses = drawn.map(([hours, degrees]) => {
        const placed = projectSkyPoint(frame, [hours, degrees]);
        const [againHours, againDegrees] = (placed &&
          unprojectScreenPoint(frame, placed)) ?? [Number.NaN, Number.NaN];

        return Math.max(
          Math.abs(((againHours - hours + 36) % 24) - 12),
          Math.abs(againDegrees - degrees),
        );
      });

      // Half the sky at least.
      expect(drawn.length).toBeGreaterThan(80);
      expect(Math.max(...misses)).toBeCloseTo(0, 4);
    });
  });

  describe(measurePixelsPerRadian, () => {
    it("is the pole's height above the middle of the stereographic map", () => {
      const frame = draw("stereographic");

      expect(measurePixelsPerRadian(frame)).toBe(450 - frame.origin.y);
    });

    it.each([...WHEELS, ...STRAIGHT])(
      "says how far the opening point of a %s map drifts, to the right as the stereographic's",
      (projection) => {
        for (const siderealDegrees of [0, 75, 190]) {
          const settings = { siderealDegrees, standardParallelDegrees: 40 };
          const frame = draw(projection, settings);
          const point = openingPoint(siderealDegrees);
          const turned = draw(projection, {
            ...settings,
            siderealDegrees: siderealDegrees + 0.001,
          });
          const from = place(frame, point);
          const to = place(turned, point);
          const radians = (0.001 * Math.PI) / 180;

          expect(to.x).toBeGreaterThan(from.x);
          expect(
            (to.x - from.x) / (radians * measurePixelsPerRadian(frame)),
          ).toBeCloseTo(1, 3);
        }
      },
    );
  });

  describe(computeTuningView, () => {
    it("zooms out of the stereographic close-up alone", () => {
      expect(
        computeTuningView(draw("stereographic"), "red").frame.tuning,
      ).toBeDefined();

      for (const projection of [...WHEELS, ...STRAIGHT]) {
        const frame = draw(projection);

        expect(computeTuningView(frame, "red")).toStrictEqual({
          background: "red",
          frame,
        });
      }
    });
  });
});
