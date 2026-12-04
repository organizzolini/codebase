import moment from "moment-timezone";
import { constants } from "sweph";
import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { EphemerisUnavailableError } from "../../ephemeris.constants";

import { EphemerisResultService } from "./ephemeris-result.service";

describe("ephemeris utilities", () => {
  let service: EphemerisResultService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(EphemerisResultService));
  });

  describe("assertSwissEphemerisResult", () => {
    const subject = { body: "mars", tool: "calc" };

    it("accepts a calc result computed from the Swiss Ephemeris files", () => {
      expect(() => {
        service.assertSwissEphemerisResult(
          { error: "", flag: constants.SEFLG_SWIEPH | constants.SEFLG_SPEED },
          subject,
        );
      }).not.toThrow();
    });

    it("accepts a pheno_ut result, whose flag is the ephemeris alone", () => {
      expect(() => {
        service.assertSwissEphemerisResult(
          { error: "", flag: constants.SEFLG_SWIEPH },
          { body: "moon", tool: "pheno_ut" },
        );
      }).not.toThrow();
    });

    it("throws the library's error when the call failed", () => {
      expect(() => {
        service.assertSwissEphemerisResult(
          { error: "boom", flag: -1 },
          subject,
        );
      }).toThrow("calc failed for mars: boom");
    });

    it("does not mistake a failure for a fallback", () => {
      expect(() => {
        service.assertSwissEphemerisResult(
          { error: "boom", flag: -1 },
          subject,
        );
      }).not.toThrow(EphemerisUnavailableError);
    });

    it("throws when the built-in Moshier ephemeris answered a calc", () => {
      expect(() => {
        service.assertSwissEphemerisResult(
          {
            error:
              "SwissEph file 'sepl_18.se1' not found\nusing Moshier eph.; ",
            flag: constants.SEFLG_MOSEPH | constants.SEFLG_SPEED,
          },
          subject,
        );
      }).toThrow(EphemerisUnavailableError);
    });

    it("throws when the built-in Moshier ephemeris answered a pheno_ut", () => {
      expect(() => {
        service.assertSwissEphemerisResult(
          { error: "", flag: constants.SEFLG_MOSEPH },
          { body: "moon", tool: "pheno_ut" },
        );
      }).toThrow("pheno_ut for moon did not use the Swiss Ephemeris files");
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
