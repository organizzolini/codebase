import { describe, expect, it } from "vitest";

import { eclipticToEquatorial } from "../use-skyfield-overrides/skyfield-geometry.utilities";
import { DEFAULT_OBSERVER } from "../use-skyfield/skyfield.constants";

import {
  frameSkyfieldTarget,
  listTargetBodySlugs,
  locateSkyfieldTarget,
  projectSkyfieldPoint,
  unprojectSkyfieldPoint,
} from "./skyfield-framing.utilities";

import type {
  SkyfieldCameraPose,
  SkyfieldEquatorialPoint,
} from "../use-skyfield/skyfield.types";
import type {
  SkyfieldFramingContext,
  SkyfieldTarget,
} from "./use-skyfield-target.types";

const RADIANS = Math.PI / 180;
const SCALE = 800;

function atLongitude(longitude: number): { x: number; y: number } {
  return projectSkyfieldPoint(eclipticToEquatorial(longitude), SCALE);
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
      projectSkyfieldPoint(point, SCALE),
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
    referenceScale: SCALE,
    siderealDegrees: 137,
    viewport: { height: 800, width: 1280 },
    ...overrides,
  };
}

/** Where the camera draws a plane point, mirroring `renderMotionFrame`. */
function toScreen(
  pose: Readonly<SkyfieldCameraPose>,
  point: Readonly<{ x: number; y: number }>,
  context: Readonly<SkyfieldFramingContext>,
): { x: number; y: number } {
  const spin =
    -(
      context.siderealDegrees +
      (pose.longitudeDegrees - DEFAULT_OBSERVER.longitudeDegrees)
    ) * RADIANS;
  const radiusCenter =
    context.referenceScale *
    Math.tan(((90 - pose.altitudeDegrees) * RADIANS) / 2);
  const { height, width } = context.viewport;

  return {
    x:
      width / 2 +
      pose.zoom * (point.x * Math.cos(spin) - point.y * Math.sin(spin)),
    y:
      height / 2 -
      pose.zoom * radiusCenter +
      pose.zoom * (point.x * Math.sin(spin) + point.y * Math.cos(spin)),
  };
}

const PAIR: SkyfieldTarget = {
  bodySlugs: ["mars", "venus"],
  kind: "aspect",
  slug: "opposite",
};

describe("skyfield framing", () => {
  describe(projectSkyfieldPoint, () => {
    it.each([89, 45, 0, -30])(
      "is reversible at declination %i",
      (declination) => {
        const point = {
          declinationDegrees: declination,
          rightAscensionHours: 17,
        };
        const back = unprojectSkyfieldPoint(
          projectSkyfieldPoint(point, SCALE),
          SCALE,
        );

        expect(back.declinationDegrees).toBeCloseTo(declination, 6);
        expect(back.rightAscensionHours).toBeCloseTo(17, 6);
      },
    );
  });

  describe(frameSkyfieldTarget, () => {
    const mars = { declinationDegrees: 20, rightAscensionHours: 6 };

    it("centers a body at its altitude and a 50° field of view", () => {
      const context = makeContext({ bodies: makeBodies({ mars }) });
      const pose = frame({ kind: "body", slug: "mars" }, context);

      expect(pose.altitudeDegrees).toBeCloseTo(20, 6);
      expect(pose.zoom).toBeCloseTo(90 / 50, 9);
      expectCentered(pose, projectSkyfieldPoint(mars, SCALE), context);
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
      expectCentered(pose, projectSkyfieldPoint(mars, SCALE), context);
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

      const tall = {
        referenceScale: 400,
        viewport: { height: 800, width: 400 },
      };
      const sides = [
        [eclipticToEquatorial(30), eclipticToEquatorial(210)],
        // Level with each other, so the width is what limits the zoom.
        [
          { declinationDegrees: 0, rightAscensionHours: 4 },
          { declinationDegrees: 0, rightAscensionHours: 8 },
        ],
      ] as const;

      for (const [first, second] of sides) {
        const bodies = new Map([
          ["mars", projectSkyfieldPoint(first, 400)],
          ["venus", projectSkyfieldPoint(second, 400)],
        ]);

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
        viewport: { height: 100, width: 100 },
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

  describe(locateSkyfieldTarget, () => {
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
        projectSkyfieldPoint(
          { declinationDegrees: 60, rightAscensionHours: 11 },
          SCALE,
        ),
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
