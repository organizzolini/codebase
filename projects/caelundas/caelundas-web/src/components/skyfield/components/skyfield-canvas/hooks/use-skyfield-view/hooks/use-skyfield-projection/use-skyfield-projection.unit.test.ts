import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useSkyfieldProjection } from "./use-skyfield-projection";

import type { SkyfieldTransition } from "../../../../../../hooks/use-skyfield-camera/use-skyfield-camera.types";
import type {
  ScreenPoint,
  SkyfieldFrame,
  SkyPoint,
} from "../../use-skyfield-view.types";

const {
  blendFrames,
  computeBackdropView,
  computeEclipticLongitude,
  computePolarView,
  computeTuningView,
  createPlaneFrame,
  isOnCanvas,
  projectCoordinates,
  projectSkyPoint,
  unprojectScreenPoint,
} = renderHook(() => useSkyfieldProjection()).result.current;

const VIEWPORT = { height: 800, width: 1200 };

const BACKDROP_SETTINGS = {
  siderealDegrees: 0,
  verticalFieldOfViewDegrees: 90,
};

const FRAME: SkyfieldFrame = {
  center: { x: 0, y: 0 },
  outerPolarDegrees: 135,
  pole: { x: 0, y: 0 },
  rotationDegrees: 0,
  scale: 100,
  viewport: VIEWPORT,
  zoom: 1,
};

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
      computeBackdropView: expect.any(Function) as unknown,
      computeEclipticLongitude: expect.any(Function) as unknown,
      computePolarView: expect.any(Function) as unknown,
      computeTuningView: expect.any(Function) as unknown,
      createPlaneFrame: expect.any(Function) as unknown,
      isOnCanvas: expect.any(Function) as unknown,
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

  describe(unprojectScreenPoint, () => {
    it("returns every projected point of the sky", () => {
      const frame = {
        ...FRAME,
        pole: { x: 600, y: -37 },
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

  describe(computePolarView, () => {
    it("reproduces the camera translate at the default altitude and zoom", () => {
      const frame = computePolarView(
        { altitudeDegrees: 45, longitudeDegrees: -74, zoom: 1 },
        VIEWPORT,
        { siderealDegrees: 120 },
      );

      expect(frame.pole.x).toBe(600);
      expect(frame.pole.y.toFixed(2)).toBe("65.71");
      expect(frame.scale.toFixed(3)).toBe("807.043");
      expect(frame.rotationDegrees).toBe(-120);
      expect(frame.outerPolarDegrees).toBe(135);
      expect(frame.center).toStrictEqual({ x: 600, y: 400 });
    });

    it("zooms about the screen centre and turns with the longitude", () => {
      const frame = computePolarView(
        { altitudeDegrees: 45, longitudeDegrees: -64, zoom: 2 },
        VIEWPORT,
        { siderealDegrees: 0 },
      );

      expect(frame.zoom).toBe(2);
      expect(frame.rotationDegrees).toBe(-10);
      expect(project({ ...frame, rotationDegrees: 0 }, [12, 45]).y).toBeCloseTo(
        400,
        9,
      );
    });
  });

  describe(computeBackdropView, () => {
    it.each([
      [0, 0],
      [90, -23.44],
      [270, 23.44],
    ])(
      "centers the ecliptic at %i degrees, 30 degrees of sky tall",
      (siderealDegrees, declination) => {
        const frame = computeBackdropView(
          { siderealDegrees, verticalFieldOfViewDegrees: 90 },
          VIEWPORT,
        );
        // Half a turn from hour 0 is straight below the pole.
        const hours = (siderealDegrees / 15 + 12) % 24;
        const top = project(frame, [hours, declination + 15]);
        const bottom = project(frame, [hours, declination - 15]);

        expect(top.x).toBeCloseTo(600, 0);
        expect(top.y).toBeCloseTo(0, 0);
        expect(bottom.y).toBeCloseTo(800, 0);
        expect(frame.pole.y).toBeLessThan(0);
        expect(frame.rotationDegrees).toBeCloseTo(-siderealDegrees, 9);
        expect(frame.outerPolarDegrees).toBe(179);
        expect(frame.zoom).toBe(1);
      },
    );

    it.each([
      [45, 15],
      [450, 90],
      [1, 2],
    ])(
      "spans the link's field of view of %i as %i degrees",
      (verticalFieldOfViewDegrees, spanned) => {
        const frame = computeBackdropView(
          { siderealDegrees: 0, verticalFieldOfViewDegrees },
          VIEWPORT,
        );
        const top = project(frame, [12, spanned / 2]);
        const bottom = project(frame, [12, -spanned / 2]);

        expect(top.y).toBeCloseTo(0, 6);
        expect(bottom.y).toBeCloseTo(800, 6);
      },
    );
  });

  describe(blendFrames, () => {
    const from = {
      ...FRAME,
      pole: { x: 100, y: 0 },
      rotationDegrees: 350,
      scale: 400,
      zoom: 4,
    };
    const to = {
      ...FRAME,
      pole: { x: 300, y: 200 },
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
        pole: from.pole,
        rotationDegrees: 350,
        scale: 400,
      });
      // A whole turn on, which draws the same.
      expect(blendFrames(glide(1), to)).toMatchObject({
        pole: to.pole,
        rotationDegrees: 370,
        scale: 100,
      });
    });

    it("zooms evenly and turns the shorter way between", () => {
      const half = blendFrames(glide(0.5), to);

      expect(half).toMatchObject({
        pole: { x: 200, y: 100 },
        rotationDegrees: 360,
      });
      expect(half.scale).toBeCloseTo(200, 9);
      expect(half.zoom).toBeCloseTo(2, 9);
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
      const extent = Math.hypot(600, 800 - backdrop.pole.y) + 24 + 30;

      expect(tuning.pole).toStrictEqual({ x: 600, y: 400 });
      expect(tuning.zoom).toBeCloseTo(800 / (2 * extent), 12);
      expect(tuning.scale).toBeCloseTo(backdrop.scale * tuning.zoom, 12);
      expect(tuning.rotationDegrees).toBe(backdrop.rotationDegrees);
      expect(background).toBe("red center / 800px 800px no-repeat");
    });

    it("carries the star rings in its own pixels", () => {
      const backdrop = computeBackdropView(BACKDROP_SETTINGS, VIEWPORT);
      const { tuning, zoom } = computeTuningView(backdrop, "red").frame;
      const outer = Math.hypot(600, 800 - backdrop.pole.y) + 24;

      expect(tuning?.outer).toBeCloseTo(outer * zoom, 9);
      expect(tuning?.inner).toBeCloseTo(
        Math.max(0, -backdrop.pole.y - 24) * zoom,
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

  describe(createPlaneFrame, () => {
    it("is the unturned plane at zoom 1 about the origin", () => {
      const frame = createPlaneFrame(VIEWPORT);

      expect(frame.pole).toStrictEqual({ x: 0, y: 0 });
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
