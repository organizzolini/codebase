import { SiderealTime } from "astronomy-engine";
import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { SkyfieldSiderealTimeService } from "./skyfield-sidereal-time.service";

const INSTANT = new Date("2026-10-20T01:00:00Z");

describe(SkyfieldSiderealTimeService, () => {
  let service: SkyfieldSiderealTimeService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(
      SkyfieldSiderealTimeService,
    ));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SkyfieldSiderealTimeService);

    expect(instance).toBeInstanceOf(SkyfieldSiderealTimeService);
  });

  it("is Greenwich's sidereal time at no longitude", () => {
    expect(service.localDegrees(INSTANT, 0)).toBeCloseTo(
      SiderealTime(INSTANT) * 15,
      6,
    );
  });

  it.each([-300, -74, 300])(
    "keeps the angle at longitude %d between 0 and 360 degrees",
    (longitude) => {
      const degrees = service.localDegrees(INSTANT, longitude);

      expect(degrees).toBeGreaterThanOrEqual(0);
      expect(degrees).toBeLessThan(360);
    },
  );
});
