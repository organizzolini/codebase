import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useSkyfieldProjection } from "../../../../components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/use-skyfield-projection";
import { useSkyfieldGeometry } from "../../../use-skyfield-overrides/hooks/use-skyfield-geometry/use-skyfield-geometry";
import { SKYFIELD_PROJECTION_FAMILIES } from "../../../use-skyfield/projection-tables.constants";

import { useSkyfieldFraming } from "./use-skyfield-framing";

import type {
  ScreenPoint,
  SkyfieldFrame,
  SkyPoint,
} from "../../../../components/skyfield-canvas/hooks/use-skyfield-view/use-skyfield-view.types";
import type {
  SkyfieldCameraPose,
  SkyfieldEquatorialPoint,
} from "../../../use-skyfield/skyfield.types";
import type {
  SkyfieldFramingContext,
  SkyfieldTarget,
} from "../../use-skyfield-target.types";

const { frameSkyfieldTarget, locateSkyfieldTarget } = renderHook(() =>
  useSkyfieldFraming(),
).result.current;
const { eclipticToEquatorial } = renderHook(() => useSkyfieldGeometry()).result
  .current;
const {
  computeCameraView,
  computeMapEdge,
  createPlaneFrame,
  projectSkyPoint,
  unprojectScreenPoint,
} = renderHook(() => useSkyfieldProjection()).result.current;

const VIEWPORT = { height: 800, width: 1280 };

const DESKTOP = { height: 900, width: 1440 };

const PHONE = { height: 844, width: 390 };

/** Where a point a map cannot show is drawn. */
const OFF_MAP = { x: Number.NaN, y: Number.NaN };

function atLongitude(longitude: number): SkyPoint {
  return toSkyPoint(eclipticToEquatorial(longitude));
}

/** Where the camera draws points of the sky. */
function drawPoints(
  pose: Readonly<SkyfieldCameraPose>,
  points: readonly SkyPoint[],
  context: Readonly<SkyfieldFramingContext>,
): { x: number; y: number }[] {
  return points.map(
    (point) => projectSkyPoint(viewOf(pose, context), point) ?? OFF_MAP,
  );
}

function expectCentered(
  pose: Readonly<SkyfieldCameraPose>,
  point: SkyPoint,
  context: Readonly<SkyfieldFramingContext>,
): void {
  const [{ x, y } = OFF_MAP] = drawPoints(pose, [point], context);

  expect(x).toBeCloseTo(context.viewport.width / 2, 6);
  expect(y).toBeCloseTo(context.viewport.height / 2, 6);
}

function expectInside(
  target: SkyfieldTarget,
  points: readonly SkyPoint[],
  context: Readonly<SkyfieldFramingContext>,
): void {
  const pose = frame(target, context);

  expect(locateSkyfieldTarget(target, context)).toHaveLength(points.length);
  expect(Object.values(pose).every((value) => Number.isFinite(value))).toBe(
    true,
  );

  for (const { x, y } of drawPoints(pose, points, context)) {
    expect(x).toBeGreaterThanOrEqual(0);
    expect(x).toBeLessThanOrEqual(context.viewport.width);
    expect(y).toBeGreaterThanOrEqual(0);
    expect(y).toBeLessThanOrEqual(context.viewport.height);
  }
}

function frame(
  target: SkyfieldTarget,
  context: Readonly<SkyfieldFramingContext>,
): SkyfieldCameraPose {
  const pose = frameSkyfieldTarget(target, context);

  if (pose === undefined) {
    throw new Error("The target is not on the sky.");
  }

  return pose;
}

function makeBodies(
  points: Readonly<Record<string, SkyfieldEquatorialPoint>>,
): SkyfieldFramingContext["bodies"] {
  return new Map(
    Object.entries(points).map(([slug, point]) => [
      slug,
      [point.rightAscensionHours, point.declinationDegrees],
    ]),
  );
}

function makeConstellation(
  name: string,
  stars: readonly (readonly [number, number])[],
): SkyfieldFramingContext["constellations"][number] {
  return {
    designation: name,
    edgeCount: 0,
    isZodiac: false,
    name,
    starCount: stars.length,
    stars: stars.map(([rightAscensionHours, declinationDegrees], index) => ({
      colorIndex: 0,
      declinationDegrees,
      hipparcosNumber: index + 1,
      magnitude: 2,
      rightAscensionHours,
    })),
  };
}

function makeContext(
  overrides?: Readonly<Partial<SkyfieldFramingContext>>,
): SkyfieldFramingContext {
  return {
    bodies: new Map(),
    constellations: [],
    findStar: () => undefined,
    plane: createPlaneFrame(overrides?.viewport ?? VIEWPORT),
    siderealDegrees: 137,
    viewport: VIEWPORT,
    ...overrides,
  };
}

function toSkyPoint(point: Readonly<SkyfieldEquatorialPoint>): SkyPoint {
  return [point.rightAscensionHours, point.declinationDegrees];
}

/** The frame the camera draws a pose on. */
function viewOf(
  pose: Readonly<SkyfieldCameraPose>,
  { plane, siderealDegrees, viewport }: Readonly<SkyfieldFramingContext>,
): SkyfieldFrame {
  return computeCameraView(pose, viewport, { ...plane, siderealDegrees });
}

const PAIR: SkyfieldTarget = {
  bodySlugs: ["mars", "venus"],
  kind: "aspect",
  slug: "opposition",
};

describe(useSkyfieldFraming, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useSkyfieldFraming());

    expect(result.current).toStrictEqual({
      frameSkyfieldTarget: expect.any(Function) as unknown,
      locateSkyfieldTarget: expect.any(Function) as unknown,
    });
  });

  describe("frameSkyfieldTarget", () => {
    const mars = { declinationDegrees: 20, rightAscensionHours: 6 };

    it("centers a body at its altitude and a 50° field of view", () => {
      const context = makeContext({ bodies: makeBodies({ mars }) });
      const pose = frame({ kind: "body", slug: "mars" }, context);

      expect(pose.altitudeDegrees).toBeCloseTo(20, 6);
      expect(pose.zoom).toBeCloseTo(90 / 50, 9);
      expectCentered(pose, toSkyPoint(mars), context);
    });

    it.each([
      [{ kind: "sign", slug: "leo" }, 135, 65],
      [{ kind: "division", slug: "lammas" }, 135, 50],
      [{ kind: "apsis", slug: "perihelion" }, 103, 50],
    ] as const)(
      "centers %o on longitude %i",
      (target, longitude, fieldOfView) => {
        const context = makeContext();
        const pose = frame(target, context);

        expect(pose.zoom).toBeCloseTo(90 / fieldOfView, 9);
        expectCentered(pose, atLongitude(longitude), context);
      },
    );

    it("centers a star at a 35° field of view", () => {
      const context = makeContext({ findStar: () => mars });
      const pose = frame({ hipparcosNumber: 32_349, kind: "star" }, context);

      expect(pose.zoom).toBeCloseTo(90 / 35, 9);
      expectCentered(pose, toSkyPoint(mars), context);
    });

    it("fits every star of a constellation, closer for a smaller one", () => {
      const orionStars: readonly SkyPoint[] = [
        [5.92, 7.4],
        [5.24, -8.2],
        [5.42, 6.35],
        [5.8, -9.67],
        [5.59, 9.9],
      ];
      const hydraStars: readonly SkyPoint[] = [
        [8.62, 5.7],
        [9.46, -8.66],
        [13.32, -23.17],
        [14.11, -26.7],
      ];
      const context = makeContext({
        constellations: [
          makeConstellation("Orion", orionStars),
          makeConstellation("Hydra", hydraStars),
        ],
      });
      const orion: SkyfieldTarget = { kind: "constellation", slug: "orion" };
      const hydra: SkyfieldTarget = { kind: "constellation", slug: "hydra" };

      expectInside(orion, orionStars, context);
      expectInside(hydra, hydraStars, context);
      expect(frame(orion, context).zoom).toBeGreaterThan(
        frame(hydra, context).zoom,
      );
    });

    it("fits two bodies 180° apart on the ecliptic", () => {
      expect.hasAssertions();

      for (const longitude of [0, 30, 90]) {
        const first = eclipticToEquatorial(longitude);
        const second = eclipticToEquatorial(longitude + 180);

        expectInside(
          PAIR,
          [toSkyPoint(first), toSkyPoint(second)],
          makeContext({ bodies: makeBodies({ mars: first, venus: second }) }),
        );
      }
    });

    it("fits inside the width of a tall viewport", () => {
      expect.hasAssertions();

      const tall = { viewport: { height: 800, width: 400 } };
      const sides = [
        [eclipticToEquatorial(30), eclipticToEquatorial(210)],
        // Level with each other, so the width is what limits the zoom.
        [
          { declinationDegrees: 0, rightAscensionHours: 4 },
          { declinationDegrees: 0, rightAscensionHours: 8 },
        ],
      ] as const;

      for (const [first, second] of sides) {
        const bodies = makeBodies({ mars: first, venus: second });

        expectInside(
          PAIR,
          [toSkyPoint(first), toSkyPoint(second)],
          makeContext({ ...tall, bodies }),
        );
      }
    });

    it("zooms out past 225° to fit opposite bodies on a narrow window", () => {
      const context = makeContext({
        bodies: makeBodies({
          mars: { declinationDegrees: 0, rightAscensionHours: 6 },
          venus: { declinationDegrees: 0, rightAscensionHours: 18 },
        }),
        viewport: { height: 800, width: 400 },
      });
      const pose = frame(PAIR, context);
      const points: readonly SkyPoint[] = [
        [6, 0],
        [18, 0],
      ];
      const [first, second] = drawPoints(pose, points, context);

      // Level with each other, the worst case for a narrow window.
      expect(first?.y).toBeCloseTo(second?.y ?? Number.NaN, 6);

      expectInside(PAIR, points, context);
    });

    it("keeps a season's quarter of the ecliptic on screen", () => {
      const context = makeContext();
      const spring: SkyfieldTarget = { kind: "season", slug: "spring" };

      expect.hasAssertions();

      expectInside(
        spring,
        Array.from({ length: 19 }, (_, step) => atLongitude(step * 5)),
        context,
      );
    });

    it.each([
      ["stereographic", VIEWPORT],
      ["gnomonic", VIEWPORT],
      ["stereographic", PHONE],
      ["gnomonic", PHONE],
    ] as const)(
      "frames the whole sky about the pole: %s in %o",
      (projection, viewport) => {
        const context = makeContext({
          plane: createPlaneFrame(viewport, { projection }),
          viewport,
        });
        const pose = frame({ kind: "sky", slug: "whole" }, context);

        expect(pose.altitudeDegrees).toBe(90);
        expect(pose.zoom).toBeCloseTo(90 / 225, 9);
        expectCentered(pose, [0, 90], context);
      },
    );

    it("holds a fitted field of view between 20° and 450°", () => {
      const together = makeContext({
        bodies: makeBodies({ mars, venus: mars }),
      });
      const apart = makeContext({
        bodies: makeBodies({
          mars: eclipticToEquatorial(0),
          venus: eclipticToEquatorial(180),
        }),
        viewport: { height: 800, width: 100 },
      });

      expect(frame(PAIR, together).zoom).toBeCloseTo(90 / 20, 9);
      expect(frame(PAIR, apart).zoom).toBeCloseTo(90 / 450, 9);
    });

    it.each(
      [
        "stereographic",
        "azimuthalEquidistant",
        "lambertEqualArea",
        "orthographic",
        "gnomonic",
      ].flatMap((projection) => [
        { pole: "north", projection },
        { pole: "south", projection },
      ]) as Pick<SkyfieldFrame, "pole" | "projection">[],
    )(
      "centers a target of either half of the sky on the $projection map, the $pole pole up",
      (settings) => {
        for (const declinationDegrees of [-89, -60, 0, 10, 70]) {
          const star = { declinationDegrees, rightAscensionHours: 6 };
          const context = makeContext({
            findStar: () => star,
            plane: createPlaneFrame(VIEWPORT, settings),
          });
          const pose = frame({ hipparcosNumber: 1, kind: "star" }, context);

          expect(pose.altitudeDegrees).toBeCloseTo(
            settings.pole === "north"
              ? declinationDegrees
              : -declinationDegrees,
            6,
          );
          expectCentered(pose, toSkyPoint(star), context);
        }
      },
    );

    it("frames the whole sky about the chosen pole", () => {
      const context = makeContext({
        plane: createPlaneFrame(VIEWPORT, {
          pole: "south",
          projection: "orthographic",
        }),
      });
      const pose = frame({ kind: "sky", slug: "whole" }, context);

      expect(pose.altitudeDegrees).toBe(90);
      expectCentered(pose, [0, -90], context);
    });

    it.each([
      "stereographic",
      "azimuthalEquidistant",
      "lambertEqualArea",
      "orthographic",
      "gnomonic",
    ] as const)("fits a pair with a margin on the %s map", (projection) => {
      const context = makeContext({
        bodies: makeBodies({
          mars: { declinationDegrees: -20, rightAscensionHours: 4 },
          venus: { declinationDegrees: -50, rightAscensionHours: 9 },
        }),
        plane: createPlaneFrame(VIEWPORT, { pole: "south", projection }),
      });
      const pose = frame(PAIR, context);

      const reaches = drawPoints(
        pose,
        [
          [4, -20],
          [9, -50],
        ],
        context,
      ).map(({ x, y }) => Math.hypot(x - 640, y - 400));

      expect(Math.max(...reaches)).toBeCloseTo(400 / 1.2, 6);
      // The middle is between them, but for a slight lean to the pole.
      expect(Math.min(...reaches)).toBeGreaterThan(330);
    });

    it("frames nothing for bodies a half-sky map cannot hold together", () => {
      const context = makeContext({
        bodies: makeBodies({
          jupiter: { declinationDegrees: 0, rightAscensionHours: 15 },
          mars: { declinationDegrees: 0, rightAscensionHours: 0 },
          venus: { declinationDegrees: 0, rightAscensionHours: 10 },
        }),
        plane: createPlaneFrame(VIEWPORT, { projection: "orthographic" }),
      });

      expect(
        frameSkyfieldTarget(
          {
            bodySlugs: ["jupiter", "mars", "venus"],
            kind: "aspect",
            slug: "grand_trine",
          },
          context,
        ),
      ).toBeUndefined();
    });

    it.each(["equirectangular", "mercator"] as const)(
      "centers a star on the %s map, whichever pole is chosen",
      (projection) => {
        for (const point of [
          [0.01, -60],
          [23.99, 20],
          [2.5, 89.3],
        ] as const) {
          const [rightAscensionHours, declinationDegrees] = point;
          const context = makeContext({
            findStar: () => ({ declinationDegrees, rightAscensionHours }),
            plane: createPlaneFrame(VIEWPORT, { pole: "south", projection }),
          });
          const pose = frame({ hipparcosNumber: 1, kind: "star" }, context);
          const [place] = drawPoints(pose, [point], context);

          expect(pose.altitudeDegrees).toBeCloseTo(declinationDegrees, 6);
          expect(place?.x).toBeCloseTo(640, 6);
          expect(place?.y).toBeCloseTo(400, 6);
        }
      },
    );

    it.each<{
      name: string;
      points: readonly [SkyPoint, SkyPoint];
      projection: "equirectangular" | "mercator";
    }>(
      (["equirectangular", "mercator"] as const).flatMap((projection) => [
        {
          name: "a pair across right ascension 0h",
          points: [
            [23, 10],
            [1, -5],
          ],
          projection,
        },
        {
          name: "a pair a third of the sky apart",
          points: [
            [20, 50],
            [4, -30],
          ],
          projection,
        },
      ]),
    )("fits $name on the $projection map", ({ points, projection }) => {
      const [[firstHours, firstDegrees], [secondHours, secondDegrees]] = points;
      const contextTurned = (hours: number): SkyfieldFramingContext =>
        makeContext({
          bodies: new Map<string, SkyPoint>([
            ["mars", [(firstHours + hours) % 24, firstDegrees]],
            ["venus", [(secondHours + hours) % 24, secondDegrees]],
          ]),
          plane: createPlaneFrame(VIEWPORT, { projection }),
        });
      const context = contextTurned(0);
      const pose = frame(PAIR, context);
      const places = drawPoints(pose, points, context);
      const [middle] = drawPoints(pose, [[0, pose.altitudeDegrees]], context);

      for (const { x, y } of places) {
        expect(x).toBeGreaterThan(0);
        expect(x).toBeLessThan(1280);
        expect(y).toBeGreaterThan(0);
        expect(y).toBeLessThan(800);
      }

      // Framed the short way, about 0h, and as close as a pair about 12h.
      expect(Math.abs((middle?.x ?? 0) - 640)).toBeLessThan(100);
      expect(pose.zoom).toBeCloseTo(frame(PAIR, contextTurned(12)).zoom, 9);
    });

    // A phone is taller than the map, so there is no sky at its top edge.
    it.each([
      { top: expect.closeTo(74, 0) as unknown, viewport: DESKTOP },
      { top: undefined, viewport: PHONE },
    ])(
      "fits the width of a Mercator map alone, in $viewport",
      ({ top, viewport }) => {
        const context = makeContext({
          plane: createPlaneFrame(viewport, { projection: "mercator" }),
          viewport,
        });
        const pose = frame({ kind: "sky", slug: "whole" }, context);
        const view = viewOf(pose, context);

        expect(pose.altitudeDegrees).toBeCloseTo(0, 9);
        expect(2 * computeMapEdge(view).halfWidth).toBeCloseTo(
          viewport.width,
          6,
        );
        expect(
          unprojectScreenPoint(view, { x: viewport.width / 2, y: 0 })?.[1],
        ).toStrictEqual(top);
      },
    );

    it("fits the whole equirectangular map with a margin, centered on the equator", () => {
      const context = makeContext({
        plane: createPlaneFrame(VIEWPORT, {
          projection: "equirectangular",
          standardParallelDegrees: 40,
        }),
      });
      const pose = frame({ kind: "sky", slug: "whole" }, context);
      const { halfHeight, halfWidth } = computeMapEdge(viewOf(pose, context));

      expect(pose.altitudeDegrees).toBeCloseTo(0, 9);
      expect(halfWidth).toBeLessThan(640);
      expect(halfHeight).toBeLessThan(400);
      // As large as fits, short of the margin or of the widest zoom.
      expect(Math.max(halfWidth / 640, halfHeight / 400)).toBeGreaterThan(0.8);
    });

    it.each([
      ["equirectangular", VIEWPORT],
      ["mollweide", VIEWPORT],
      ["hammer", VIEWPORT],
      ["azimuthalEquidistant", VIEWPORT],
      ["lambertEqualArea", VIEWPORT],
      ["orthographic", VIEWPORT],
      ["equirectangular", PHONE],
      ["mollweide", PHONE],
      ["hammer", PHONE],
      ["azimuthalEquidistant", PHONE],
      ["lambertEqualArea", PHONE],
      ["orthographic", PHONE],
    ] as const)(
      "fits the whole %s map with its margin in %o",
      (projection, viewport) => {
        const context = makeContext({
          plane: createPlaneFrame(viewport, { projection }),
          viewport,
        });
        const pose = frame({ kind: "sky", slug: "whole" }, context);
        const { halfHeight, halfWidth } = computeMapEdge(viewOf(pose, context));

        expect(pose.altitudeDegrees).toBeCloseTo(
          SKYFIELD_PROJECTION_FAMILIES[projection] === "polar" ? 90 : 0,
          9,
        );
        expect(
          Math.max(
            (2 * halfWidth) / viewport.width,
            (2 * halfHeight) / viewport.height,
          ),
        ).toBeCloseTo(1 / 1.2, 9);
      },
    );

    it.each(["mollweide", "hammer"] as const)(
      "turns the %s map to a target, zoomed no closer than keeps it in view",
      (projection) => {
        const at = (point: SkyPoint): [SkyfieldCameraPose, ScreenPoint] => {
          const [rightAscensionHours, declinationDegrees] = point;
          const context = makeContext({
            findStar: () => ({ declinationDegrees, rightAscensionHours }),
            plane: createPlaneFrame(VIEWPORT, { projection }),
          });
          const pose = frame({ hipparcosNumber: 1, kind: "star" }, context);
          const [drawn = { x: Number.NaN, y: Number.NaN }] = drawPoints(
            pose,
            [point],
            context,
          );

          return [pose, drawn];
        };
        const [near, nearPlace] = at([23.5, 5]);
        const [far, farPlace] = at([2.5, -80]);

        // A star's own zoom, unless the star would be off the window.
        expect(near.zoom).toBeCloseTo(90 / 35, 9);
        expect(far.zoom).toBeLessThan(1);

        for (const pose of [near, far]) {
          expect(pose.altitudeDegrees).toBe(0);
        }

        for (const { x, y } of [nearPlace, farPlace]) {
          expect(x).toBeCloseTo(640, 6);
          expect(Math.abs(y - 400)).toBeLessThanOrEqual(400 / 1.2 + 1e-6);
        }
      },
    );

    it.each(["mollweide", "hammer"] as const)(
      "fits a high star to a phone's height alone on the %s map",
      (projection) => {
        const star: SkyPoint = [2.5, 80];
        const context = makeContext({
          findStar: () => ({
            declinationDegrees: 80,
            rightAscensionHours: 2.5,
          }),
          plane: createPlaneFrame(PHONE, { projection }),
          viewport: PHONE,
        });
        const pose = frame({ hipparcosNumber: 1, kind: "star" }, context);

        expect(drawPoints(pose, [star], context)[0]?.y).toBeCloseTo(
          PHONE.height / 2 - PHONE.height / 2 / 1.2,
          6,
        );
      },
    );

    it("wraps the longitude without rounding it", () => {
      const context = makeContext({
        findStar: () => ({ declinationDegrees: 0, rightAscensionHours: 1 }),
        siderealDegrees: 0.012_34,
      });
      const pose = frame({ hipparcosNumber: 1, kind: "star" }, context);

      // -74 + 15 - 180 - 0.01234 = -239.01234, which is 120.98766.
      expect(pose.longitudeDegrees).toBeCloseTo(120.987_66, 6);
    });
  });

  describe("locateSkyfieldTarget", () => {
    const bodies = makeBodies({
      mars: { declinationDegrees: 0, rightAscensionHours: 1 },
    });

    it.each([
      [{ kind: "body", slug: "venus" }],
      [PAIR],
      [{ kind: "eclipse", slug: "solar" }],
      [{ hipparcosNumber: 32_349, kind: "star" }],
      [{ kind: "constellation", slug: "orion" }],
    ] as const)("finds nothing to frame for an absent %o", (target) => {
      const context = makeContext({ bodies });

      expect(locateSkyfieldTarget(target, context)).toBeUndefined();
      expect(frameSkyfieldTarget(target, context)).toBeUndefined();
    });

    it("finds a constellation by its normalized name", () => {
      const context = makeContext({
        constellations: [makeConstellation("Ursa Major", [[11, 60]])],
      });

      expect(
        locateSkyfieldTarget(
          { kind: "constellation", slug: "ursa_major" },
          context,
        ),
      ).toStrictEqual([
        {
          x: expect.closeTo(0, 9) as unknown,
          y: expect.closeTo(0, 9) as unknown,
        },
      ]);
    });
  });
});
