import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { MetricsRowsService } from "./metrics-rows.service";

describe(MetricsRowsService, () => {
  const service = new MetricsRowsService();

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(MetricsRowsService);

    expect(instance).toBeInstanceOf(MetricsRowsService);
  });

  describe("metrics utilities", () => {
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
});
