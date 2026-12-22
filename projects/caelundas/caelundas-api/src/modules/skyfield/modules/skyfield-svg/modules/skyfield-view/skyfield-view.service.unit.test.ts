import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { DEFAULT_OPTIONS } from "../../../../skyfield.constants";
import { SkyfieldProjectionService } from "../skyfield-projection/skyfield-projection.service";

import { SkyfieldViewService } from "./skyfield-view.service";

import type { ResolvedSkyfieldOptions } from "../../../../skyfield.types";

const OPTIONS: ResolvedSkyfieldOptions = {
  ...DEFAULT_OPTIONS,
  aspects: [],
  bodies: [],
  constellationBoundaries: [],
  constellationSegments: [],
  height: 700,
  latitudeDegrees: 40,
  localSiderealDegrees: 0,
  showStars: true,
  signPie: false,
  signs: [],
  signSubdivisions: { decans: false, halves: false },
  stars: [],
  wheel: {
    eighths: false,
    helios: false,
    hexadecans: false,
    quarters: false,
  },
  width: 1100,
};

describe(SkyfieldViewService, () => {
  let service: SkyfieldViewService;

  const providers = [SkyfieldProjectionService];

  beforeAll(async () => {
    const built = await buildTestingModule(SkyfieldViewService, { providers });

    service = built.instance;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SkyfieldViewService, {
      providers,
    });

    expect(instance).toBeInstanceOf(SkyfieldViewService);
  });

  describe("computeGeometry", () => {
    it("keeps the pole above the top edge by limiting the field of view", () => {
      expect.hasAssertions();

      const geometry = service.computeGeometry({
        ...OPTIONS,
        verticalFieldOfViewDegrees: 90,
      });

      expect(geometry.fieldOfView.clamped).toBe(true);
      expect(geometry.poleY).toBeLessThan(0);
    });

    it("spans from the pole to the southern sky when fullDome is enabled", () => {
      expect.hasAssertions();

      const geometry = service.computeGeometry({
        ...OPTIONS,
        fullDome: true,
      });

      expect(geometry.innerRadius).toBe(0);
      expect(geometry.outerRadius).toBeGreaterThan(geometry.scale * 2);
      expect(geometry.fieldOfView.clamped).toBe(false);
    });
  });

  describe("computeMotion", () => {
    it("turns slower for a slower requested speed", () => {
      expect.hasAssertions();

      const geometry = service.computeGeometry(OPTIONS);
      const slow = service.computeMotion(geometry, {
        ...OPTIONS,
        pixelsPerSecond: 1,
      });
      const fast = service.computeMotion(geometry, {
        ...OPTIONS,
        pixelsPerSecond: 10,
      });

      expect(slow.periodSeconds).toBeGreaterThan(fast.periodSeconds);
    });
  });

  describe("buildViewport", () => {
    it("fits the window, or the whole ring for the tuning view", () => {
      expect.hasAssertions();

      const geometry = service.computeGeometry(OPTIONS);

      expect(service.buildViewport(geometry, OPTIONS).viewBox).toBe(
        "0 0 1100 700",
      );
      expect(
        service.buildViewport(geometry, { ...OPTIONS, debug: true }).overlay,
      ).toContain(">pole</text>");
    });
  });
});
