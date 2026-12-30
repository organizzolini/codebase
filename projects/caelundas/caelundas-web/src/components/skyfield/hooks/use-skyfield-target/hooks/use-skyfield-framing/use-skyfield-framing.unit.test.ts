import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useSkyfieldProjection } from "../../../../components/skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/use-skyfield-projection";
import { useSkyfieldGeometry } from "../../../use-skyfield-overrides/hooks/use-skyfield-geometry/use-skyfield-geometry";

import { useSkyfieldFraming } from "./use-skyfield-framing";

import type {
  SkyfieldCameraPose,
  SkyfieldEquatorialPoint,
} from "../../../use-skyfield/skyfield.types";
import type {
  SkyfieldFramingContext,
  SkyfieldTarget,
} from "../../use-skyfield-target.types";

const { frameSkyfieldTarget, listTargetBodySlugs, locateSkyfieldTarget } =
  renderHook(() => useSkyfieldFraming()).result.current;
const { eclipticToEquatorial } = renderHook(() => useSkyfieldGeometry()).result
  .current;
const {
  computePolarView,
  createPlaneFrame,
  projectSkyPoint,
  unprojectScreenPoint,
} = renderHook(() => useSkyfieldProjection()).result.current;

const VIEWPORT = { height: 800, width: 1280 };

function atLongitude(longitude: number): { x: number; y: number } {
  return onPlane(eclipticToEquatorial(longitude));
}

function expectCentered(
  pose: Readonly<SkyfieldCameraPose>,
  point: Readonly<{ x: number; y: number }>,
  context: Readonly<SkyfieldFramingContext>,
): void {
  const { x, y } = toScreen(pose, point, context);

  expect(x).toBeCloseTo(context.viewport.width / 2, 6);
  expect(y).toBeCloseTo(context.viewport.height / 2, 6);
}

function expectInside(
  target: SkyfieldTarget,
  context: Readonly<SkyfieldFramingContext>,
): void {
  const pose = frame(target, context);
  const points = locateSkyfieldTarget(target, context) ?? [];

  expect(points.length).toBeGreaterThan(0);
  expect(Object.values(pose).every((value) => Number.isFinite(value))).toBe(
    true,
  );

  for (const point of points) {
    const { x, y } = toScreen(pose, point, context);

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

/** Where a sky point lies on the plane targets are framed on. */
function onPlane(
  point: Readonly<SkyfieldEquatorialPoint>,
  viewport = VIEWPORT,
): { x: number; y: number } {
  const placed = projectSkyPoint(createPlaneFrame(viewport), [
    point.rightAscensionHours,
    point.declinationDegrees,
  ]);

  if (placed === undefined) {
    throw new Error("The point is off the plane.");
  }

  return placed;
}

/** Where the camera draws a plane point. */
function toScreen(
  pose: Readonly<SkyfieldCameraPose>,
  point: Readonly<{ x: number; y: number }>,
  context: Readonly<SkyfieldFramingContext>,
): { x: number; y: number } {
  const sky = unprojectScreenPoint(context.plane, point);
  const screen =
    sky &&
    projectSkyPoint(
      computePolarView(pose, context.viewport, {
        pole: context.plane.pole,
        projection: context.plane.projection,
        siderealDegrees: context.siderealDegrees,
      }),
      sky,
    );

  return screen ?? { x: Number.NaN, y: Number.NaN };
}

const PAIR: SkyfieldTarget = {
  bodySlugs: ["mars", "venus"],
  kind: "aspect",
  slug: "opposite",
};

describe(useSkyfieldFraming, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useSkyfieldFraming());

    expect(result.current).toStrictEqual({
      frameSkyfieldTarget: expect.any(Function) as unknown,
      listTargetBodySlugs: expect.any(Function) as unknown,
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
      expectCentered(pose, onPlane(mars), context);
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
      expectCentered(pose, onPlane(mars), context);
    });

    it("fits every star of a constellation, closer for a smaller one", () => {
      const context = makeContext({
        constellations: [
          makeConstellation("Orion", [
            [5.92, 7.4],
            [5.24, -8.2],
            [5.42, 6.35],
            [5.8, -9.67],
            [5.59, 9.9],
          ]),
          makeConstellation("Hydra", [
            [8.62, 5.7],
            [9.46, -8.66],
            [13.32, -23.17],
            [14.11, -26.7],
          ]),
        ],
      });
      const orion: SkyfieldTarget = { kind: "constellation", slug: "orion" };
      const hydra: SkyfieldTarget = { kind: "constellation", slug: "hydra" };

      expectInside(orion, context);
      expectInside(hydra, context);
      expect(frame(orion, context).zoom).toBeGreaterThan(
        frame(hydra, context).zoom,
      );
    });

    it("fits two bodies 180° apart on the ecliptic", () => {
      expect.hasAssertions();

      for (const longitude of [0, 30, 90]) {
        const bodies = makeBodies({
          mars: eclipticToEquatorial(longitude),
          venus: eclipticToEquatorial(longitude + 180),
        });

        expectInside(PAIR, makeContext({ bodies }));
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

        expectInside(PAIR, makeContext({ ...tall, bodies }));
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
      const [first, second] = (locateSkyfieldTarget(PAIR, context) ?? []).map(
        (point) => toScreen(pose, point, context),
      );

      // Level with each other, the worst case for a narrow window.
      expect(first?.y).toBeCloseTo(second?.y ?? Number.NaN, 6);

      expectInside(PAIR, context);
    });

    it("keeps a season's quarter of the ecliptic on screen", () => {
      const context = makeContext();
      const spring: SkyfieldTarget = { kind: "season", slug: "spring" };
      const pose = frame(spring, context);

      expect(locateSkyfieldTarget(spring, context)).toHaveLength(19);
      expectInside(spring, context);

      for (const longitude of [0, 90]) {
        const { x, y } = toScreen(pose, atLongitude(longitude), context);

        expect(x).toBeGreaterThanOrEqual(0);
        expect(x).toBeLessThanOrEqual(1280);
        expect(y).toBeGreaterThanOrEqual(0);
        expect(y).toBeLessThanOrEqual(800);
      }
    });

    it("frames the whole sky about the pole", () => {
      const context = makeContext();
      const pose = frame({ kind: "sky", slug: "whole" }, context);

      expect(pose.altitudeDegrees).toBe(90);
      expect(pose.zoom).toBeCloseTo(90 / 225, 9);
      expectCentered(pose, { x: 0, y: 0 }, context);
    });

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

    it("holds the altitude at -45° for a target far south", () => {
      const context = makeContext({
        findStar: () => ({ declinationDegrees: -70, rightAscensionHours: 2 }),
      });

      expect(
        frame({ hipparcosNumber: 1, kind: "star" }, context).altitudeDegrees,
      ).toBe(-45);
    });

    it("centers a southern target on the south pole's map", () => {
      const star = { declinationDegrees: -60, rightAscensionHours: 6 };
      const context = makeContext({
        findStar: () => star,
        plane: createPlaneFrame(VIEWPORT, {
          pole: "south",
          projection: "lambertEqualArea",
        }),
      });
      const target: SkyfieldTarget = { hipparcosNumber: 1, kind: "star" };
      const [point = { x: Number.NaN, y: Number.NaN }] =
        locateSkyfieldTarget(target, context) ?? [];
      const pose = frame(target, context);

      expect(pose.altitudeDegrees).toBeCloseTo(60, 6);
      expectCentered(pose, point, context);
    });

    it("holds the altitude at -45° for a target far north of the south pole", () => {
      const context = makeContext({
        findStar: () => ({ declinationDegrees: 70, rightAscensionHours: 2 }),
        plane: createPlaneFrame(VIEWPORT, {
          pole: "south",
          projection: "stereographic",
        }),
      });

      expect(
        frame({ hipparcosNumber: 1, kind: "star" }, context).altitudeDegrees,
      ).toBe(-45);
    });

    it("frames the whole sky about the chosen pole", () => {
      const context = makeContext({
        plane: createPlaneFrame(VIEWPORT, {
          pole: "south",
          projection: "orthographic",
        }),
      });
      const pose = frame({ kind: "sky", slug: "whole" }, context);

      expect(pose.altitudeDegrees).toBe(90);
      expectCentered(pose, { x: 0, y: 0 }, context);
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

      for (const point of locateSkyfieldTarget(PAIR, context) ?? []) {
        const { x, y } = toScreen(pose, point, context);

        expect(Math.hypot(x - 640, y - 400)).toBeCloseTo(400 / 1.2, 6);
      }
    });

    it("frames nothing for a target off a half-sky map", () => {
      const context = makeContext({
        findStar: () => ({ declinationDegrees: 10, rightAscensionHours: 2 }),
        plane: createPlaneFrame(VIEWPORT, {
          pole: "south",
          projection: "orthographic",
        }),
      });

      expect(
        frameSkyfieldTarget({ hipparcosNumber: 1, kind: "star" }, context),
      ).toBeUndefined();
    });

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
        onPlane({ declinationDegrees: 60, rightAscensionHours: 11 }),
      ]);
    });
  });

  describe(listTargetBodySlugs, () => {
    it.each([
      [{ kind: "body", slug: "mars" }, ["mars"]],
      [PAIR, ["mars", "venus"]],
      [{ kind: "eclipse", slug: "lunar" }, ["sun", "moon"]],
      [{ kind: "sign", slug: "leo" }, []],
      [undefined, []],
    ] as const)("lists the bodies of %o", (target, slugs) => {
      expect(listTargetBodySlugs(target)).toStrictEqual(slugs);
    });
  });
});
