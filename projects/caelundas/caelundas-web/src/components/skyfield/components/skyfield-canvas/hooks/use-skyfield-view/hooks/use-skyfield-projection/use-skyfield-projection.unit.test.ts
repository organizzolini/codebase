import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useSkyfieldProjection } from "./use-skyfield-projection";

import type { SkyfieldTransition } from "../../../../../../hooks/use-skyfield-camera/use-skyfield-camera.types";
import type { SkyfieldPole } from "../../../../../../hooks/use-skyfield/skyfield.types";
import type {
  ScreenPoint,
  SkyfieldFrame,
  SkyPoint,
} from "../../use-skyfield-view.types";

const {
  blendFrames,
  centerPlaneFrame,
  computeBackdropView,
  computeCameraView,
  computeEclipticLongitude,
  computeMapEdge,
  computeTuningView,
  createPlaneFrame,
  crossesSeam,
  isOnCanvas,
  measurePixelsPerRadian,
  projectCoordinates,
  projectSkyPoint,
  unprojectScreenPoint,
} = renderHook(() => useSkyfieldProjection()).result.current;

const VIEWPORT = { height: 800, width: 1200 };

const BACKDROP_SETTINGS: Parameters<typeof computeBackdropView>[0] = {
  bottomAltitudeDegrees: 0,
  latitudeDegrees: 90,
  pole: "north",
  projection: "stereographic",
  siderealDegrees: 0,
  standardParallelDegrees: 0,
  verticalFieldOfViewDegrees: 90,
};

const FRAME: SkyfieldFrame = {
  center: { x: 0, y: 0 },
  centerDeclinationDegrees: 0,
  origin: { x: 0, y: 0 },
  outerPolarDegrees: 135,
  pole: "north",
  projection: "stereographic",
  rotationDegrees: 0,
  scale: 100,
  standardParallelDegrees: 0,
  viewport: VIEWPORT,
  zoom: 1,
};

const PROJECTIONS = [
  { maximum: 179, projection: "stereographic" },
  { maximum: 179, projection: "azimuthalEquidistant" },
  { maximum: 179, projection: "lambertEqualArea" },
  { maximum: 90, projection: "orthographic" },
  { maximum: 85, projection: "gnomonic" },
] as const;

const POLES = ["north", "south"] as const;

/** A map about (600, 400), of 100 pixels a radian. */
const CYLINDER: SkyfieldFrame = {
  ...FRAME,
  origin: { x: 600, y: 400 },
  projection: "equirectangular",
  // Right ascension 6h, or 90 degrees, in the middle.
  rotationDegrees: 90,
  scale: 200,
};

const ELLIPSES = ["mollweide", "hammer"] as const;

const CYLINDERS = [
  { maximum: 90, projection: "equirectangular" },
  { maximum: 89, projection: "mercator" },
] as const;

/** The declination some degrees from a pole. */
function declinationFrom(pole: SkyfieldPole, polarDegrees: number): number {
  return pole === "north" ? 90 - polarDegrees : polarDegrees - 90;
}

/** A Mercator map's height at a declination, in radians. */
function mercatorHeight(degrees: number): number {
  return Math.log(Math.tan(Math.PI / 4 + (degrees * Math.PI) / 360));
}

function project(frame: SkyfieldFrame, point: SkyPoint): ScreenPoint {
  const projected = projectSkyPoint(frame, point);

  if (projected === undefined) {
    throw new Error("off the sky");
  }

  return projected;
}

function unproject(frame: SkyfieldFrame, point: ScreenPoint): SkyPoint {
  const sky = unprojectScreenPoint(frame, point);

  if (sky === undefined) {
    throw new Error("off the sky");
  }

  return sky;
}

describe(useSkyfieldProjection, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useSkyfieldProjection());

    expect(result.current).toStrictEqual({
      blendFrames: expect.any(Function) as unknown,
      centerPlaneFrame: expect.any(Function) as unknown,
      computeBackdropView: expect.any(Function) as unknown,
      computeCameraView: expect.any(Function) as unknown,
      computeEclipticLongitude: expect.any(Function) as unknown,
      computeMapEdge: expect.any(Function) as unknown,
      computeTuningView: expect.any(Function) as unknown,
      createPlaneFrame: expect.any(Function) as unknown,
      crossesSeam: expect.any(Function) as unknown,
      isOnCanvas: expect.any(Function) as unknown,
      measurePixelsPerRadian: expect.any(Function) as unknown,
      projectCoordinates: expect.any(Function) as unknown,
      projectSkyPoint: expect.any(Function) as unknown,
      unprojectScreenPoint: expect.any(Function) as unknown,
    });
  });

  describe(projectSkyPoint, () => {
    it.each([
      [90, 0],
      [60, 100 * Math.tan(Math.PI / 12)],
      [0, 100],
      [-30, 100 * Math.tan(Math.PI / 3)],
    ])(
      "draws declination %d at radius %d from the pole",
      (declination, radius) => {
        const { x, y } = project(FRAME, [0, declination]);

        expect(x).toBeCloseTo(0, 9);
        expect(y).toBeCloseTo(-radius, 9);
      },
    );

    it("runs right ascension clockwise, turned by the frame", () => {
      expect(project(FRAME, [6, 0]).x).toBeCloseTo(100, 9);
      expect(project(FRAME, [12, 0]).y).toBeCloseTo(100, 9);

      const turned = project({ ...FRAME, rotationDegrees: 90 }, [0, 0]);

      expect(turned.x).toBeCloseTo(100, 9);
      expect(turned.y).toBeCloseTo(0, 9);
    });

    it("draws nothing past the outer polar distance or at the antipode", () => {
      expect(projectSkyPoint(FRAME, [0, -45.001])).toBeUndefined();
      expect(
        projectSkyPoint({ ...FRAME, outerPolarDegrees: 180 }, [0, -90]),
      ).toBeUndefined();
    });
  });

  describe("projectSkyPoint in every projection", () => {
    it.each([
      ["stereographic", 60, 100 * Math.tan(Math.PI / 6)],
      ["stereographic", 90, 100],
      ["azimuthalEquidistant", 60, (100 * Math.PI) / 6],
      ["azimuthalEquidistant", 90, (100 * Math.PI) / 4],
      ["lambertEqualArea", 60, 50],
      ["lambertEqualArea", 90, 100 * Math.SQRT1_2],
      ["orthographic", 60, 25 * Math.sqrt(3)],
      ["orthographic", 90, 50],
      ["gnomonic", 60, 50 * Math.sqrt(3)],
    ] as const)(
      "draws the %s sky %d degrees from either pole at radius %d",
      (projection, polarDegrees, radius) => {
        for (const pole of POLES) {
          const { x, y } = project({ ...FRAME, pole, projection }, [
            0,
            declinationFrom(pole, polarDegrees),
          ]);

          expect(x).toBeCloseTo(0, 9);
          expect(y).toBeCloseTo(-radius, 9);
        }
      },
    );

    it.each(PROJECTIONS)(
      "draws the $projection sky up to $maximum degrees, whatever the frame asks",
      ({ maximum, projection }) => {
        for (const pole of POLES) {
          const frame = { ...FRAME, outerPolarDegrees: 180, pole, projection };
          const at = (polarDegrees: number): ScreenPoint | undefined =>
            projectSkyPoint(frame, [0, declinationFrom(pole, polarDegrees)]);

          expect(at(maximum)).toBeDefined();
          expect(at(maximum + 0.001)).toBeUndefined();
        }
      },
    );

    it("puts declination -90 at the origin of the south pole's view", () => {
      const frame = {
        ...FRAME,
        origin: { x: 7, y: 9 },
        pole: "south",
      } as const;

      expect(projectSkyPoint(frame, [5, -90])).toStrictEqual({ x: 7, y: 9 });
    });

    it("runs right ascension counter-clockwise about the south pole", () => {
      const south = { ...FRAME, pole: "south" } as const;

      expect(project(south, [6, 0]).x).toBeCloseTo(-100, 9);
      expect(project(south, [12, 0]).y).toBeCloseTo(100, 9);
      expect(project(south, [18, 0]).x).toBeCloseTo(100, 9);
      expect(project({ ...south, rotationDegrees: 90 }, [0, 0]).x).toBeCloseTo(
        -100,
        9,
      );
    });
  });

  describe("unprojectScreenPoint in every projection", () => {
    it.each(
      PROJECTIONS.flatMap((row) => POLES.map((pole) => ({ ...row, pole }))),
    )(
      "returns every point of the $projection sky about the $pole pole",
      ({ maximum, pole, projection }) => {
        const frame = {
          ...FRAME,
          origin: { x: 600, y: -37 },
          outerPolarDegrees: maximum,
          pole,
          projection,
          rotationDegrees: -211.5,
        };

        const polars: number[] = [maximum];

        for (let polar = 0.1; polar < maximum; polar += 0.7) {
          polars.push(polar);
        }

        for (const polar of polars) {
          const point: SkyPoint = [
            (polar * 5) % 24,
            declinationFrom(pole, polar),
          ];
          const [hours, declination] = unproject(frame, project(frame, point));

          expect(((hours - point[0] + 36) % 24) - 12).toBeCloseTo(0, 9);
          // At the orthographic rim a rounding error grows to its square root.
          expect(declination).toBeCloseTo(point[1], polar === maximum ? 4 : 9);
        }
      },
    );

    it.each([
      // The rim is half the scale out; 85 degrees is 571.5 pixels out.
      ["orthographic", 49.9, 50.1],
      ["gnomonic", 571, 572],
    ] as const)("finds no sky past the %s edge", (projection, inside, past) => {
      const frame = { ...FRAME, projection };

      expect(unprojectScreenPoint(frame, { x: inside, y: 0 })).toBeDefined();
      expect(unprojectScreenPoint(frame, { x: past, y: 0 })).toBeUndefined();
    });
  });

  describe(unprojectScreenPoint, () => {
    it("returns every projected point of the sky", () => {
      const frame = {
        ...FRAME,
        origin: { x: 600, y: -37 },
        rotationDegrees: -211.5,
      };
      let seed = 1;
      const random = (): number => {
        seed = (seed * 48_271) % 2_147_483_647;

        return seed / 2_147_483_647;
      };

      for (let index = 0; index < 500; index += 1) {
        const point: SkyPoint = [random() * 24, random() * 134 - 44];
        const [hours, declination] = unproject(frame, project(frame, point));

        // 23.999… and 0 are one right ascension.
        expect(((hours - point[0] + 36) % 24) - 12).toBeCloseTo(0, 9);
        expect(declination).toBeCloseTo(point[1], 9);
      }
    });

    it("finds no sky past the outer polar distance", () => {
      expect(unprojectScreenPoint(FRAME, { x: 250, y: 0 })).toBeUndefined();
    });
  });

  describe(computeCameraView, () => {
    it("reproduces the camera translate at the default altitude and zoom", () => {
      const frame = computeCameraView(
        { altitudeDegrees: 45, longitudeDegrees: -74, zoom: 1 },
        VIEWPORT,
        {
          pole: "north",
          projection: "stereographic",
          siderealDegrees: 120,
          standardParallelDegrees: 0,
        },
      );

      expect(frame.origin.x).toBe(600);
      expect(frame.origin.y.toFixed(2)).toBe("65.71");
      expect(frame.scale.toFixed(3)).toBe("807.043");
      expect(frame.rotationDegrees).toBe(-120);
      expect(frame.outerPolarDegrees).toBe(135);
      expect(frame.center).toStrictEqual({ x: 600, y: 400 });
    });

    it("zooms about the screen centre and turns with the longitude", () => {
      const frame = computeCameraView(
        { altitudeDegrees: 45, longitudeDegrees: -64, zoom: 2 },
        VIEWPORT,
        {
          pole: "north",
          projection: "stereographic",
          siderealDegrees: 0,
          standardParallelDegrees: 0,
        },
      );

      expect(frame.zoom).toBe(2);
      expect(frame.rotationDegrees).toBe(-10);
      expect(project({ ...frame, rotationDegrees: 0 }, [12, 45]).y).toBeCloseTo(
        400,
        9,
      );
    });
  });

  describe("computeCameraView in every projection", () => {
    const viewAt = (
      altitudeDegrees: number,
      settings: Pick<SkyfieldFrame, "pole" | "projection">,
    ): SkyfieldFrame =>
      computeCameraView(
        { altitudeDegrees, longitudeDegrees: -74, zoom: 1 },
        VIEWPORT,
        {
          ...settings,
          siderealDegrees: 0,
          standardParallelDegrees: 0,
        },
      );

    it.each(PROJECTIONS)(
      "centers the $projection view on the altitude, counted from the chosen pole",
      ({ maximum, projection }) => {
        const north = viewAt(45, { pole: "north", projection });
        const south = viewAt(45, { pole: "south", projection });

        expect(unproject(north, north.center)[1]).toBeCloseTo(45, 9);
        expect(unproject(south, south.center)[1]).toBeCloseTo(-45, 9);
        expect(south).toStrictEqual({ ...north, pole: "south" });
        expect(north.outerPolarDegrees).toBe(Math.min(135, maximum));
      },
    );

    it.each([
      ["orthographic", 0],
      ["gnomonic", 5],
    ] as const)(
      "stops the %s altitude at the map's edge on both sides of the pole",
      (projection, lowest) => {
        for (const pole of POLES) {
          const originAt = (altitude: number): ScreenPoint =>
            viewAt(altitude, { pole, projection }).origin;

          expect(originAt(-45)).toStrictEqual(originAt(lowest));
          expect(originAt(lowest + 1)).not.toStrictEqual(originAt(lowest));
          expect(originAt(200)).toStrictEqual(originAt(180 - lowest));
          expect(originAt(135).y).toBeGreaterThan(400);
        }
      },
    );
  });

  describe("computeBackdropView in every projection", () => {
    it.each(PROJECTIONS)(
      "spans the window with the $projection field of view",
      ({ maximum, projection }) => {
        const frame = computeBackdropView(
          {
            ...BACKDROP_SETTINGS,
            bottomAltitudeDegrees: 20,
            projection,
            verticalFieldOfViewDegrees: 40,
          },
          VIEWPORT,
        );

        expect(project(frame, [12, 20]).y).toBeCloseTo(800, 9);
        expect(project(frame, [12, 60]).y).toBeCloseTo(0, 9);
        expect(frame.outerPolarDegrees).toBe(maximum);
      },
    );

    it.each([
      ["orthographic", 90],
      ["gnomonic", 85],
    ] as const)(
      "holds the %s bottom edge on the map",
      (projection, maximum) => {
        const frame = computeBackdropView(
          { ...BACKDROP_SETTINGS, bottomAltitudeDegrees: -45, projection },
          VIEWPORT,
        );

        expect(project(frame, [12, 90 - maximum]).y).toBeCloseTo(800, 6);
        expect(project(frame, [12, 89]).y).toBeCloseTo(0, 6);
      },
    );

    it("holds the top edge on the map beyond a pole near the horizon", () => {
      const frame = computeBackdropView(
        {
          ...BACKDROP_SETTINGS,
          bottomAltitudeDegrees: 89,
          latitudeDegrees: 1,
          projection: "gnomonic",
        },
        VIEWPORT,
      );

      // Past the pole, right ascension 0 is what runs down the window.
      expect(project(frame, [0, 5]).y).toBeCloseTo(0, 6);
      expect(project(frame, [0, 7]).y).toBeCloseTo(800, 6);
    });

    it("mirrors the northern view from latitude -40 with the south pole", () => {
      const north = computeBackdropView(
        { ...BACKDROP_SETTINGS, latitudeDegrees: 40, siderealDegrees: 30 },
        VIEWPORT,
      );
      const south = computeBackdropView(
        {
          ...BACKDROP_SETTINGS,
          latitudeDegrees: -40,
          pole: "south",
          siderealDegrees: 30,
        },
        VIEWPORT,
      );
      const { x, y } = project(north, [9, 25]);
      const mirrored = project(south, [9, -25]);

      expect(mirrored.x).toBeCloseTo(1200 - x, 9);
      expect(mirrored.y).toBeCloseTo(y, 9);
    });
  });

  describe(computeBackdropView, () => {
    it("puts the bottom altitude on the bottom edge and the pole above the top", () => {
      const frame = computeBackdropView(
        { ...BACKDROP_SETTINGS, siderealDegrees: 30 },
        VIEWPORT,
      );
      const bottom = project({ ...frame, rotationDegrees: 0 }, [12, 0]);

      expect(bottom.x).toBeCloseTo(600, 9);
      expect(bottom.y).toBeCloseTo(800, 9);
      expect(frame.origin.y).toBeLessThan(0);
      expect(frame.rotationDegrees).toBe(-30);
      expect(frame.outerPolarDegrees).toBe(179);
      expect(frame.zoom).toBe(1);
    });

    it.each([
      [{ verticalFieldOfViewDegrees: 200 }, 0, 89],
      [{ latitudeDegrees: 40 }, 0, 39],
      [{ verticalFieldOfViewDegrees: 1 }, 0, 2],
      [{ bottomAltitudeDegrees: -60, verticalFieldOfViewDegrees: 30 }, -45, 30],
      [{ bottomAltitudeDegrees: 120 }, 89, 2],
    ])("clamps %o", (settings, bottomAltitude, fieldOfView) => {
      const merged = { ...BACKDROP_SETTINGS, ...settings };
      const frame = computeBackdropView(merged, VIEWPORT);
      const bottomPolar = merged.latitudeDegrees - bottomAltitude;
      const bottom = project(frame, [12, 90 - bottomPolar]);
      const top = project(frame, [12, 90 - (bottomPolar - fieldOfView)]);

      expect(bottom.y - top.y).toBeCloseTo(800, 6);
      expect(top.y).toBeCloseTo(0, 6);
    });
  });

  describe("projectSkyPoint on a cylindrical map", () => {
    it("draws an even grid with right ascension growing to the left", () => {
      expect(project(CYLINDER, [6, 0])).toStrictEqual({ x: 600, y: 400 });
      expect(project(CYLINDER, [9, 0]).x).toBeCloseTo(
        600 - (100 * Math.PI) / 4,
        9,
      );
      expect(project(CYLINDER, [6, 45]).y).toBeCloseTo(
        400 - (100 * Math.PI) / 4,
        9,
      );
    });

    it("narrows the grid to be true to scale at the standard parallel", () => {
      const frame = { ...CYLINDER, standardParallelDegrees: 60 };

      expect(project(frame, [9, 0]).x).toBeCloseTo(
        600 - (100 * Math.PI) / 8,
        9,
      );
      expect(project(frame, [6, 45]).y).toBe(project(CYLINDER, [6, 45]).y);
    });

    it("stretches a Mercator map toward the poles, whatever the parallel", () => {
      const frame = {
        ...CYLINDER,
        projection: "mercator",
        standardParallelDegrees: 60,
      } as const;
      const { x, y } = project(frame, [9, 60]);

      expect(x).toBeCloseTo(600 - (100 * Math.PI) / 4, 9);
      expect(y).toBeCloseTo(400 - 100 * mercatorHeight(60), 9);
    });

    it("draws a Mercator map up to 89 degrees and no farther", () => {
      const frame = { ...CYLINDER, projection: "mercator" } as const;

      expect(project(frame, [6, 89]).y).toBeCloseTo(
        400 - 100 * mercatorHeight(89),
        6,
      );
      expect(project(frame, [6, -89]).y).toBeCloseTo(
        400 + 100 * mercatorHeight(89),
        6,
      );
      expect(projectSkyPoint(frame, [6, 89.001])).toBeUndefined();
      expect(projectSkyPoint(frame, [6, -90])).toBeUndefined();
      expect(projectSkyPoint(CYLINDER, [6, 90])).toBeDefined();
    });

    it.each(CYLINDERS)(
      "slides the whole $projection map sideways as the sky turns",
      ({ projection }) => {
        const frame = { ...CYLINDER, projection };
        const turned = { ...frame, rotationDegrees: 80 };
        const step = (100 * 10 * Math.PI) / 180;

        for (const point of [
          [6, 0],
          [2, 70],
          [11, -45],
        ] as const) {
          const from = project(frame, point);
          const to = project(turned, point);

          expect(to.x - from.x).toBeCloseTo(step, 9);
          expect(to.y).toBe(from.y);
        }
      },
    );

    it.each(CYLINDERS)(
      "puts the center declination of an oblique $projection map in its middle",
      ({ projection }) => {
        const frame = {
          ...CYLINDER,
          centerDeclinationDegrees: 30,
          projection,
        };
        const { x, y } = project(frame, [6, 30]);

        expect(x).toBeCloseTo(600, 9);
        expect(y).toBeCloseTo(400, 9);
        // The meridian stays upright, and north stays up.
        expect(project(frame, [6, 50]).x).toBeCloseTo(600, 9);
        expect(project(frame, [6, 50]).y).toBeLessThan(400);
        expect(project(frame, [7, 30]).x).toBeLessThan(600);
      },
    );

    it.each(
      CYLINDERS.flatMap((row) =>
        [0, 30, -75, 90].map((centerDeclinationDegrees) => ({
          ...row,
          centerDeclinationDegrees,
        })),
      ),
    )(
      "returns every point of a $projection map centered at $centerDeclinationDegrees",
      ({ centerDeclinationDegrees, projection }) => {
        const frame = {
          ...CYLINDER,
          centerDeclinationDegrees,
          projection,
          rotationDegrees: -211.5,
          standardParallelDegrees: 40,
        };

        // An oblique Mercator map leaves out the sky about its own poles.
        const drawn = Array.from({ length: 200 }, (_, index): SkyPoint => [
          (index * 5.3) % 24,
          88 - index * 0.88,
        ]).filter((point) => projectSkyPoint(frame, point) !== undefined);

        expect(drawn.length).toBeGreaterThan(190);

        for (const point of drawn) {
          const [hours, declination] = unproject(frame, project(frame, point));

          expect(((hours - point[0] + 36) % 24) - 12).toBeCloseTo(0, 7);
          expect(declination).toBeCloseTo(point[1], 7);
        }
      },
    );

    it.each(CYLINDERS)(
      "finds the $projection sky up to the map's edge and none past it",
      ({ projection }) => {
        const frame = { ...CYLINDER, projection };
        const { halfHeight, halfWidth } = computeMapEdge(frame);

        for (const [x, y] of [
          [halfWidth, 0],
          [-halfWidth, 0],
          [0, halfHeight],
          [0, -halfHeight],
        ] as const) {
          const at = (share: number): SkyPoint | undefined =>
            unprojectScreenPoint(frame, {
              x: 600 + x * share,
              y: 400 + y * share,
            });

          expect(at(1)).toBeDefined();
          expect(at(1.001)).toBeUndefined();
        }
      },
    );
  });

  describe("computeCameraView on a cylindrical map", () => {
    it.each(CYLINDERS)(
      "centers the $projection view on the altitude as a declination",
      ({ projection }) => {
        const settings = {
          pole: "south",
          projection,
          siderealDegrees: 120,
          standardParallelDegrees: 20,
        } as const;
        const camera = { altitudeDegrees: 30, longitudeDegrees: -64, zoom: 2 };
        const frame = computeCameraView(camera, VIEWPORT, settings);
        const polar = computeCameraView(camera, VIEWPORT, {
          ...settings,
          projection: "stereographic",
        });

        expect(frame).toMatchObject({
          center: { x: 600, y: 400 },
          centerDeclinationDegrees: 30,
          origin: { x: 600, y: 400 },
          standardParallelDegrees: 20,
          zoom: 2,
        });
        // One turn and one scale for every map.
        expect(frame.rotationDegrees).toBe(polar.rotationDegrees);
        expect(frame.scale).toBe(polar.scale);

        const [hours, declination] = unproject(frame, frame.center);

        // 180 + the sidereal angle of the place.
        expect(hours * 15).toBeCloseTo(310, 9);
        expect(declination).toBeCloseTo(30, 9);
      },
    );
  });

  describe("computeBackdropView on a cylindrical map", () => {
    const TALL = { height: 1200, width: 400 };

    it.each(CYLINDERS)(
      "spans the window from the bottom declination of the $projection map",
      ({ projection }) => {
        const frame = computeBackdropView(
          {
            ...BACKDROP_SETTINGS,
            bottomAltitudeDegrees: -20,
            latitudeDegrees: 0,
            projection,
            siderealDegrees: 30,
            verticalFieldOfViewDegrees: 50,
          },
          TALL,
        );

        // Right ascension 210 degrees is in the middle.
        expect(project(frame, [14, -20])).toStrictEqual({
          x: 200,
          y: expect.closeTo(1200, 9) as number,
        });
        expect(project(frame, [14, 30]).y).toBeCloseTo(0, 9);
        expect(frame.centerDeclinationDegrees).toBe(0);
        expect(frame.zoom).toBe(1);
      },
    );

    it.each([
      ["equirectangular", { bottomAltitudeDegrees: 60 }, 60, 90],
      ["mercator", { bottomAltitudeDegrees: 60 }, 60, 89],
      ["equirectangular", { bottomAltitudeDegrees: 120 }, 89, 90],
      ["mercator", { bottomAltitudeDegrees: 120 }, 88, 89],
      ["mercator", { bottomAltitudeDegrees: -90 }, -89, 1],
      ["equirectangular", { verticalFieldOfViewDegrees: 200 }, 0, 90],
      ["equirectangular", { verticalFieldOfViewDegrees: 1 }, 0, 2],
    ] as const)(
      "keeps the %s band %o on the map",
      (projection, set, low, high) => {
        const frame = computeBackdropView(
          { ...BACKDROP_SETTINGS, ...set, projection },
          TALL,
        );

        expect(project(frame, [12, low]).y).toBeCloseTo(1200, 6);
        expect(project(frame, [12, high]).y).toBeCloseTo(0, 6);
      },
    );

    it.each(CYLINDERS)(
      "fills a wide window with the $projection map, cropping the top",
      ({ projection }) => {
        const frame = computeBackdropView(
          {
            ...BACKDROP_SETTINGS,
            bottomAltitudeDegrees: -80,
            projection,
            standardParallelDegrees: 50,
          },
          { height: 300, width: 3000 },
        );

        expect(2 * computeMapEdge(frame).halfWidth).toBeCloseTo(3000, 6);
        expect(project(frame, [12, -80]).y).toBeCloseTo(300, 6);
        expect(project(frame, [12, 10]).y).toBeLessThan(0);
      },
    );
  });

  describe("on an ellipse", () => {
    const settings = {
      pole: "north",
      siderealDegrees: 120,
      standardParallelDegrees: 0,
    } as const;

    it.each(ELLIPSES)(
      "keeps the %s sky in the middle, whatever the altitude",
      (projection) => {
        const camera = { altitudeDegrees: 50, longitudeDegrees: -64, zoom: 2 };
        const frame = computeCameraView(camera, VIEWPORT, {
          ...settings,
          projection,
        });
        const polar = computeCameraView(camera, VIEWPORT, {
          ...settings,
          projection: "stereographic",
        });
        const [hours, declination] = unproject(frame, frame.center);

        // One turn and one scale for every map.
        expect(frame.rotationDegrees).toBe(polar.rotationDegrees);
        expect(frame.scale).toBe(polar.scale);
        expect(hours * 15).toBeCloseTo(310, 9);
        expect(declination).toBeCloseTo(0, 9);
        // North is up, and right ascension grows to the left.
        expect(project(frame, [310 / 15, 20]).y).toBeLessThan(400);
        expect(project(frame, [22, 0]).x).toBeLessThan(600);
      },
    );

    it.each(ELLIPSES)(
      "ends the %s map at its ellipse, where lines are split",
      (projection) => {
        const frame = { ...CYLINDER, projection };
        const { halfHeight, halfWidth, isRectangle } = computeMapEdge(frame);
        const at = (hours: number): ScreenPoint => project(frame, [hours, 60]);

        expect(isRectangle).toBe(false);
        expect(project(frame, [6, 90]).y).toBeCloseTo(400 - halfHeight, 9);
        expect(project(frame, [18, 0]).x).toBeCloseTo(600 - halfWidth, 6);
        expect(crossesSeam(frame, at(17.5), at(18.5))).toBe(true);
        expect(crossesSeam(frame, at(5), at(7))).toBe(false);
      },
    );

    it.each(ELLIPSES)(
      "draws the %s backdrop whole, whatever band the link asks for",
      (projection) => {
        const frame = computeBackdropView(
          { ...BACKDROP_SETTINGS, projection },
          VIEWPORT,
        );
        const { halfHeight, halfWidth } = computeMapEdge(frame);

        expect(halfWidth).toBeLessThan(600);
        expect(halfHeight).toBeLessThan(400);
        expect(
          computeBackdropView(
            {
              ...BACKDROP_SETTINGS,
              bottomAltitudeDegrees: 30,
              latitudeDegrees: 0,
              projection,
              verticalFieldOfViewDegrees: 20,
            },
            VIEWPORT,
          ),
        ).toStrictEqual(frame);
        expect(measurePixelsPerRadian(frame)).toBe(0);
      },
    );
  });

  describe(computeMapEdge, () => {
    it.each(PROJECTIONS)(
      "is a circle about the pole of a $projection map",
      ({ maximum, projection }) => {
        const frame = { ...FRAME, outerPolarDegrees: 179, projection };
        const polar = Math.min(135, maximum);
        const radius = Math.abs(project(frame, [0, 90 - polar]).y);

        expect(computeMapEdge(frame)).toStrictEqual({
          halfHeight: expect.closeTo(radius, 9) as number,
          halfWidth: expect.closeTo(radius, 9) as number,
          isRectangle: false,
        });
      },
    );

    it.each([
      ["equirectangular", Math.PI / 2, 0.5],
      ["mercator", mercatorHeight(89), 1],
    ] as const)("is the rectangle of a %s map", (projection, height, width) => {
      expect(
        computeMapEdge({
          ...CYLINDER,
          centerDeclinationDegrees: 40,
          projection,
          standardParallelDegrees: 60,
        }),
      ).toStrictEqual({
        halfHeight: expect.closeTo(100 * height, 6) as number,
        halfWidth: expect.closeTo(100 * width * Math.PI, 9) as number,
        isRectangle: true,
      });
    });
  });

  describe(crossesSeam, () => {
    it("tells a line across the seam from one across the middle", () => {
      const at = (hours: number): ScreenPoint => project(CYLINDER, [hours, 10]);

      // The edges are 12 hours from the middle, at 18h.
      expect(crossesSeam(CYLINDER, at(17), at(19))).toBe(true);
      expect(crossesSeam(CYLINDER, at(19), at(17))).toBe(true);
      expect(crossesSeam(CYLINDER, at(5), at(7))).toBe(false);
    });

    it("leaves a line near a map's pole whole", () => {
      const at = (hours: number): ScreenPoint => project(CYLINDER, [hours, 88]);

      expect(crossesSeam(CYLINDER, at(1), at(11))).toBe(false);
    });

    it("finds none on a polar map", () => {
      expect(crossesSeam(FRAME, { x: -900, y: 0 }, { x: 900, y: 0 })).toBe(
        false,
      );
    });
  });

  describe(measurePixelsPerRadian, () => {
    it("is the pole's height above the middle, or a radian's width", () => {
      const pole = { ...FRAME, origin: { x: 0, y: -250 } };

      expect(measurePixelsPerRadian(pole)).toBe(250);
      expect(
        measurePixelsPerRadian({ ...CYLINDER, standardParallelDegrees: 60 }),
      ).toBeCloseTo(50, 9);
    });
  });

  describe(centerPlaneFrame, () => {
    it("brings a sky point to the middle of a plane as far as its map turns", () => {
      const plane = createPlaneFrame(VIEWPORT, { projection: "mercator" });
      const { x, y } = project(centerPlaneFrame(plane, [23, 89.5]), [23, 89.5]);

      expect(x).toBeCloseTo(0, 6);
      expect(y).toBeCloseTo(0, 6);

      const ellipse = createPlaneFrame(VIEWPORT, { projection: "hammer" });

      // An ellipse turns to it alone.
      expect(centerPlaneFrame(ellipse, [23, 60])).toStrictEqual({
        ...ellipse,
        rotationDegrees: 180 - 23 * 15,
      });

      const polar = createPlaneFrame(VIEWPORT);

      expect(centerPlaneFrame(polar, [23, 60])).toBe(polar);
    });
  });

  describe(blendFrames, () => {
    const from = {
      ...FRAME,
      origin: { x: 100, y: 0 },
      rotationDegrees: 350,
      scale: 400,
      zoom: 4,
    };
    const to = {
      ...FRAME,
      origin: { x: 300, y: 200 },
      rotationDegrees: 10,
      scale: 100,
      zoom: 1,
    };

    const glide = (progress: number): SkyfieldTransition => ({
      from,
      progress,
      startedAt: 0,
      turnDegrees: 0,
    });

    it("is the view itself with no glide under way", () => {
      expect(blendFrames(undefined, to)).toBe(to);
    });

    it("starts from the one view and arrives at the other", () => {
      expect(blendFrames(glide(0), to)).toMatchObject({
        origin: from.origin,
        rotationDegrees: 350,
        scale: 400,
      });
      // A whole turn on, which draws the same.
      expect(blendFrames(glide(1), to)).toMatchObject({
        origin: to.origin,
        rotationDegrees: 370,
        scale: 100,
      });
    });

    it("zooms evenly and turns the shorter way between", () => {
      const half = blendFrames(glide(0.5), to);

      expect(half).toMatchObject({
        origin: { x: 200, y: 100 },
        rotationDegrees: 360,
      });
      expect(half.scale).toBeCloseTo(200, 9);
      expect(half.zoom).toBeCloseTo(2, 9);
    });
  });

  describe("blendFrames between maps", () => {
    const glideFrom = (from: SkyfieldFrame): SkyfieldTransition => ({
      from,
      progress: 0.5,
      startedAt: 0,
      turnDegrees: 0,
    });

    it("moves the center and the standard parallel along", () => {
      const to = {
        ...CYLINDER,
        centerDeclinationDegrees: 40,
        standardParallelDegrees: 30,
      };

      expect(blendFrames(glideFrom(CYLINDER), to)).toMatchObject({
        centerDeclinationDegrees: 20,
        standardParallelDegrees: 15,
      });
    });

    it("never reaches farther than a half-sky map draws", () => {
      const half = {
        ...FRAME,
        outerPolarDegrees: 90,
        projection: "orthographic",
      } as const;
      const blended = blendFrames(
        glideFrom({ ...FRAME, outerPolarDegrees: 179 }),
        half,
      );

      expect(blended.outerPolarDegrees).toBe(90);
      expect(computeMapEdge(blended).halfWidth).toBeCloseTo(50, 9);
    });
  });

  describe("blendFrames toward a moving goal", () => {
    it("keeps turning the way it started once the other way is shorter", () => {
      const transition = {
        from: FRAME,
        progress: 0.5,
        startedAt: 0,
        turnDegrees: 0,
      };
      const turnTo = (rotationDegrees: number): number =>
        blendFrames(transition, { ...FRAME, rotationDegrees }).rotationDegrees;
      const start = turnTo(FRAME.rotationDegrees + 175);

      expect(turnTo(FRAME.rotationDegrees + 185) - start).toBeCloseTo(5, 9);
      expect(turnTo(FRAME.rotationDegrees - 170) - start).toBeCloseTo(7.5, 9);
    });
  });

  describe(computeTuningView, () => {
    it("fits the whole ring and its margin in the middle of the window", () => {
      const backdrop = computeBackdropView(BACKDROP_SETTINGS, VIEWPORT);
      const { background, frame: tuning } = computeTuningView(backdrop, "red");
      // The ring passes the farthest corner by 24 pixels; the margin is 30.
      const extent = Math.hypot(600, 800 - backdrop.origin.y) + 24 + 30;

      expect(tuning.origin).toStrictEqual({ x: 600, y: 400 });
      expect(tuning.zoom).toBeCloseTo(800 / (2 * extent), 12);
      expect(tuning.scale).toBeCloseTo(backdrop.scale * tuning.zoom, 12);
      expect(tuning.rotationDegrees).toBe(backdrop.rotationDegrees);
      expect(background).toBe("red center / 800px 800px no-repeat");
    });

    it("carries the star rings in its own pixels", () => {
      const backdrop = computeBackdropView(BACKDROP_SETTINGS, VIEWPORT);
      const { tuning, zoom } = computeTuningView(backdrop, "red").frame;
      const outer = Math.hypot(600, 800 - backdrop.origin.y) + 24;

      expect(tuning?.outer).toBeCloseTo(outer * zoom, 9);
      expect(tuning?.inner).toBeCloseTo(
        Math.max(0, -backdrop.origin.y - 24) * zoom,
        9,
      );
    });

    it("hides what the rings leave out", () => {
      const ringed = {
        ...FRAME,
        tuning: { backdrop: FRAME, inner: 50, outer: 150 },
      };

      // The equator is 100 pixels out, the pole inside the inner ring.
      expect(projectSkyPoint(ringed, [0, 0])).toBeDefined();
      expect(projectSkyPoint(ringed, [0, 89])).toBeUndefined();
      expect(projectSkyPoint(ringed, [0, -45])).toBeUndefined();
    });
  });

  describe("computeTuningView in every projection", () => {
    it.each(PROJECTIONS)(
      "shrinks the $projection backdrop evenly about the middle",
      ({ projection }) => {
        const backdrop = computeBackdropView(
          { ...BACKDROP_SETTINGS, bottomAltitudeDegrees: 10, projection },
          VIEWPORT,
        );
        const { frame } = computeTuningView(backdrop, "red");
        const place = project(backdrop, [11, 20]);
        const tuned = project(frame, [11, 20]);

        expect(tuned.x).toBeCloseTo(
          600 + (place.x - backdrop.origin.x) * frame.zoom,
          9,
        );
        expect(tuned.y).toBeCloseTo(
          400 + (place.y - backdrop.origin.y) * frame.zoom,
          9,
        );
      },
    );
  });

  describe(createPlaneFrame, () => {
    it("is stereographic about the north pole unless told otherwise", () => {
      const north = createPlaneFrame(VIEWPORT);
      const map = { pole: "south", projection: "orthographic" } as const;

      expect(north).toMatchObject({
        pole: "north",
        projection: "stereographic",
      });
      expect(createPlaneFrame(VIEWPORT, map)).toStrictEqual({
        ...north,
        ...map,
      });
    });

    it("is the unturned plane at zoom 1 about the origin", () => {
      const frame = createPlaneFrame(VIEWPORT);

      expect(frame.origin).toStrictEqual({ x: 0, y: 0 });
      expect(frame.rotationDegrees).toBe(0);
      expect(frame.zoom).toBe(1);
      expect(project(frame, [6, 0]).x).toBeCloseTo(frame.scale, 9);
      expect(frame.scale.toFixed(3)).toBe("807.043");
    });
  });

  describe(projectCoordinates, () => {
    it("answers x and y in turn, NaN where the sky is not drawn", () => {
      const places = projectCoordinates(FRAME, Float64Array.of(6, 0, 0, -80));

      expect(places[0]).toBeCloseTo(100, 9);
      expect(places[1]).toBeCloseTo(0, 9);
      expect(places[2]).toBeNaN();
      expect(places[3]).toBeNaN();
    });
  });

  describe(computeEclipticLongitude, () => {
    it("is zero at the equinox and the tilt's worth along at hour 6", () => {
      expect(computeEclipticLongitude([0, 0])).toBeCloseTo(0);
      expect(computeEclipticLongitude([6, 23.44])).toBeCloseTo(90);
    });
  });

  describe(isOnCanvas, () => {
    it("counts a place within its reach of the window", () => {
      const viewport = { height: 600, width: 800 };

      expect(isOnCanvas(viewport, { x: -5, y: 10 }, 5)).toBe(true);
      expect(isOnCanvas(viewport, { x: -6, y: 10 }, 5)).toBe(false);
    });
  });
});
