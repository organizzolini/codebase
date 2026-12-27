import moment from "moment-timezone";
import { utc_to_jd } from "sweph";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { MINUTE_CACHE_LIMIT } from "../../ephemeris.constants";

import { EphemerisTimeService } from "./ephemeris-time.service";

import type * as Sweph from "sweph";

vi.mock("sweph", async (importOriginal) => {
  const original = await importOriginal<typeof Sweph>();
  return {
    ...original,
    utc_to_jd: vi.fn<typeof utc_to_jd>().mockReturnValue({
      data: [2_460_395.5, 2_460_395.499_306],
      error: "",
      flag: 0,
    }),
  };
});

describe(EphemerisTimeService, () => {
  let service: EphemerisTimeService;

  beforeAll(async () => {
    const { instance } = await buildTestingModule(EphemerisTimeService);

    service = instance;
  });

  describe("dateToJulianDays", () => {
    it("returns julian day values from sweph", () => {
      const result = service.dateToJulianDays(
        moment.utc("2024-03-21T00:00:00.000Z"),
      );

      expect(result.julianDayEphemerisTime).toBe(2_460_395.5);
      expect(result.julianDayUniversalTime).toBe(2_460_395.499_306);
    });

    it("throws when utc_to_jd returns a negative flag", () => {
      vi.mocked(utc_to_jd).mockReturnValueOnce({
        data: [0, 0],
        error: "conversion failed",
        flag: -1,
      });

      expect(() =>
        service.dateToJulianDays(moment.utc("2024-03-22T00:00:00.000Z")),
      ).toThrow("utc_to_jd failed");
    });

    it("converts the UTC time of a zoned moment, and leaves its zone alone", () => {
      const minute = moment.tz("2026-03-20T22:46:00", "America/New_York");
      service.dateToJulianDays(minute);

      expect(utc_to_jd).toHaveBeenLastCalledWith(2026, 3, 21, 2, 46, 0, 1);
      expect(minute.hours()).toBe(22);
    });

    it("converts a minute once, and again after the cache was full", () => {
      const minute = moment.utc("2025-01-01T00:00:00.000Z");
      service.dateToJulianDays(minute);
      vi.mocked(utc_to_jd).mockClear();
      service.dateToJulianDays(minute.clone());

      expect(utc_to_jd).not.toHaveBeenCalled();

      for (let offset = 1; offset <= MINUTE_CACHE_LIMIT; offset += 1) {
        service.dateToJulianDays(minute.clone().add(offset, "minutes"));
      }
      vi.mocked(utc_to_jd).mockClear();
      service.dateToJulianDays(minute);

      expect(utc_to_jd).toHaveBeenCalledTimes(1);
    });
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(EphemerisTimeService);

    expect(instance).toBeInstanceOf(EphemerisTimeService);
  });

  describe("generateMinutes", () => {
    it("yields start and end inclusively", () => {
      const start = moment.utc("2024-03-21T00:00:00.000Z");
      const end = moment.utc("2024-03-21T00:02:00.000Z");

      const minutes = [...service.generateMinutes(start, end)];

      expect(minutes).toHaveLength(3);
      expect(minutes[0]?.toISOString()).toBe("2024-03-21T00:00:00.000Z");
      expect(minutes[2]?.toISOString()).toBe("2024-03-21T00:02:00.000Z");
    });
  });

  describe("toEphemerisTimestamp", () => {
    it.each([
      moment.utc("2026-03-20T14:46:00.000Z"),
      moment.tz("2026-03-20T10:46:00", "America/New_York"),
      moment.tz("2026-11-01T01:30:00", "America/New_York"),
      moment.tz("2027-12-31T23:59:00", "Pacific/Auckland"),
      moment.utc("1900-01-01T00:00:00.000Z"),
      moment.utc("2100-12-31T23:59:00.000Z"),
    ])("matches the moment's own ISO string for %s", (minute) => {
      expect(service.toEphemerisTimestamp(minute)).toBe(minute.toISOString());
    });

    it("throws on an invalid moment, as an ephemeris has no key for it", () => {
      expect(() => service.toEphemerisTimestamp(moment.invalid())).toThrow(
        RangeError,
      );
    });
  });
});
