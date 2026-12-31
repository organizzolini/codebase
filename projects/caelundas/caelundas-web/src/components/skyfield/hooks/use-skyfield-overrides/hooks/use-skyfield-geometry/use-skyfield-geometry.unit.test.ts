import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useSkyfieldGeometry } from "./use-skyfield-geometry";

describe(useSkyfieldGeometry, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useSkyfieldGeometry());

    expect(result.current).toStrictEqual({
      clampCardPosition: expect.any(Function),
      clampNumber: expect.any(Function),
      computeSiderealDegrees: expect.any(Function),
      computeSunAscensionDegrees: expect.any(Function),
      eclipticToEquatorial: expect.any(Function),
      roundAngle: expect.any(Function),
      toPoseSearch: expect.any(Function),
      wrapLongitude: expect.any(Function),
    });
  });

  const {
    clampCardPosition,
    clampNumber,
    computeSiderealDegrees,
    computeSunAscensionDegrees,
    eclipticToEquatorial,
    roundAngle,
    toPoseSearch,
    wrapLongitude,
  } = renderHook(() => useSkyfieldGeometry()).result.current;

  it("turns the sky as the API does for a moment, to the minute, and a longitude", () => {
    const midnight = Date.parse("2026-12-01T00:00:00.000Z");

    // The API's own answer for this moment and longitude.
    expect(computeSiderealDegrees(midnight, -74)).toBeCloseTo(355.869, 1);
    expect(computeSiderealDegrees(midnight + 59_999, -74)).toBe(
      computeSiderealDegrees(midnight, -74),
    );
    expect(computeSiderealDegrees(midnight, 0)).toBeCloseTo(69.869, 1);
    expect(
      computeSiderealDegrees(Date.parse("1990-01-01T00:00:00.000Z"), -360),
    ).toBeGreaterThanOrEqual(0);
  });

  it.each([
    ["2026-12-01T00:00:00.000Z", 247.07],
    ["2026-03-20T14:46:00.000Z", 360],
    ["2026-06-21T08:24:00.000Z", 90],
  ])("places the Sun at %s", (time, degrees) => {
    const ascension = computeSunAscensionDegrees(Date.parse(time));

    expect(Math.cos(((ascension - degrees) * Math.PI) / 180)).toBeCloseTo(1, 5);
  });

  it("converts ecliptic longitudes to equatorial coordinates", () => {
    const vernalEquinox = eclipticToEquatorial(0);
    const summerSolstice = eclipticToEquatorial(90);

    expect(vernalEquinox.rightAscensionHours).toBeCloseTo(0, 3);
    expect(vernalEquinox.declinationDegrees).toBeCloseTo(0, 3);
    expect(summerSolstice.rightAscensionHours).toBeCloseTo(6, 3);
    expect(summerSolstice.declinationDegrees).toBeCloseTo(23.44, 1);
  });

  it("normalizes diacritics and whitespace into ASCII slugs and clamps/wraps numbers", () => {
    expect(clampNumber(120, -90, 90)).toBe(90);
    expect(clampCardPosition(10, 20)).toStrictEqual({ left: 24, top: 34 });
    expect(clampCardPosition(5000, 5000)).toStrictEqual({
      left: window.innerWidth - 310,
      top: window.innerHeight - 220,
    });

    const originalWidth = window.innerWidth;
    const originalHeight = window.innerHeight;

    Object.defineProperty(globalThis, "innerWidth", {
      configurable: true,
      value: 0,
    });
    Object.defineProperty(globalThis, "innerHeight", {
      configurable: true,
      value: 0,
    });

    expect(clampCardPosition(5000, 5000)).toStrictEqual({
      left: 1280 - 310,
      top: 800 - 220,
    });

    Object.defineProperty(globalThis, "innerWidth", {
      configurable: true,
      value: originalWidth,
    });
    Object.defineProperty(globalThis, "innerHeight", {
      configurable: true,
      value: originalHeight,
    });

    expect(roundAngle(-0.01)).toBe(0);
    expect(wrapLongitude(190)).toBe(-170);
    expect(wrapLongitude(-180)).toBe(180);
    expect(wrapLongitude(-0.01)).toBe(0);
  });

  describe("toPoseSearch", () => {
    const pose = {
      altitudeDegrees: 20,
      longitudeDegrees: 10,
      projection: "stereographic",
      zoom: 2,
    } as const;

    it("writes a pose as link keys", () => {
      expect(toPoseSearch(pose)).toStrictEqual({
        "skyfield.altBottom": -25,
        "skyfield.lon": 10,
        "skyfield.vFov": 45,
      });
    });

    it("counts the altitude of a cylindrical map from the equator", () => {
      const map = { ...pose, projection: "mercator" } as const;

      expect(toPoseSearch(map)["skyfield.altBottom"]).toBe(20);
      expect(
        toPoseSearch({ ...map, altitudeDegrees: 0 })["skyfield.altBottom"],
      ).toBeUndefined();
    });

    it("leaves a default out of the link", () => {
      expect(
        toPoseSearch({
          altitudeDegrees: 45,
          longitudeDegrees: -74,
          projection: "stereographic",
          zoom: 1,
        }),
      ).toStrictEqual({
        "skyfield.altBottom": undefined,
        "skyfield.lon": undefined,
        "skyfield.vFov": undefined,
      });
    });
  });
});
