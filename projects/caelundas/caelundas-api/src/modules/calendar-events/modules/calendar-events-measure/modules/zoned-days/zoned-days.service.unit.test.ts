import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { ZonedDaysService } from "./zoned-days.service";

describe(ZonedDaysService, () => {
  const service = new ZonedDaysService();

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(ZonedDaysService);

    expect(instance).toBeInstanceOf(ZonedDaysService);
  });

  describe("readZonedStart", () => {
    it("reads the instant a local day starts at, in the zone", () => {
      expect.hasAssertions();

      expect(service.readZonedStart("2026-03-01", "UTC")).toBe(
        Date.parse("2026-03-01T00:00:00Z"),
      );
      expect(service.readZonedStart("2026-03-01", "America/New_York")).toBe(
        Date.parse("2026-03-01T05:00:00Z"),
      );
      expect(service.readZonedStart("2026-07-01", "America/New_York")).toBe(
        Date.parse("2026-07-01T04:00:00Z"),
      );
    });
  });

  describe("shiftDay", () => {
    it("moves a day forward or back across a month", () => {
      expect.hasAssertions();

      expect(service.shiftDay("2026-03-01", -1)).toBe("2026-02-28");
      expect(service.shiftDay("2026-02-28", 2)).toBe("2026-03-02");
    });
  });
});
