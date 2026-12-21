import { describe, expect, it } from "vitest";

import {
  clampCardPosition,
  clampNumber,
  computeFocusTarget,
  eclipticToEquatorial,
  findToggledLeaf,
  normalizeSlug,
  readBaseLocalSiderealDegrees,
  roundAngle,
  wrapLongitude,
} from "./skyfield-geometry.utilities";

describe("skyfield-geometry.utilities", () => {
  it("converts ecliptic longitudes to equatorial coordinates and computes focus targets", () => {
    const vernalEquinox = eclipticToEquatorial(0);
    const summerSolstice = eclipticToEquatorial(90);

    expect(vernalEquinox.rightAscensionHours).toBeCloseTo(0, 3);
    expect(vernalEquinox.declinationDegrees).toBeCloseTo(0, 3);
    expect(summerSolstice.rightAscensionHours).toBeCloseTo(6, 3);
    expect(summerSolstice.declinationDegrees).toBeCloseTo(23.44, 1);

    expect(
      computeFocusTarget(
        { declinationDegrees: 13.5, rightAscensionHours: 10 },
        50,
        120,
      ),
    ).toStrictEqual({ altBottom: -31.5, lon: 136, vFov: 50 });
  });

  it("normalizes diacritics and whitespace into ASCII slugs and clamps/wraps numbers", () => {
    expect(normalizeSlug("Boötes")).toBe("bootes");
    expect(normalizeSlug(" Corona  Borealis ")).toBe("corona_borealis");
    expect(normalizeSlug("Ursa-Minor")).toBe("ursa_minor");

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

    expect(findToggledLeaf(["a"], ["a", "b"])).toBe("b");
    expect(findToggledLeaf(["a", "b"], ["a"])).toBe("b");
    expect(findToggledLeaf(["a"], ["a"])).toBeUndefined();
  });

  it("reads base local sidereal degrees from the SVG or falls back to current time", () => {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");

    svg.innerHTML = '<g data-skyfield-spin="" data-skyfield-lst="215.5"></g>';
    document.body.append(svg);

    expect(readBaseLocalSiderealDegrees()).toBe(215.5);

    svg.remove();

    const estimated = readBaseLocalSiderealDegrees();

    expect(estimated).toBeGreaterThanOrEqual(0);
    expect(estimated).toBeLessThan(360);
  });
});
