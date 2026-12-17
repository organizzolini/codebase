import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { DEFAULT_OPTIONS } from "../../../skyfield-catalog/skyfield-catalog.constants";
import { SkyfieldProjectionService } from "../skyfield-projection/skyfield-projection.service";

import { SkyfieldViewService } from "./skyfield-view.service";

import type { ResolvedSkyfieldOptions } from "../../../skyfield-catalog/skyfield-catalog.types";

const OPTIONS: ResolvedSkyfieldOptions = {
  ...DEFAULT_OPTIONS,
  constellationSegments: [],
  height: 700,
  latitudeDegrees: 40,
  localSiderealDegrees: 0,
  stars: [],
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
