import { createMock } from "@golevelup/ts-vitest";
import moment from "moment-timezone";
import {
  calc,
  constants,
  type nod_aps_ut,
  nod_aps_ut as nodApsUt,
  set_topo,
} from "sweph";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

vi.mock("sweph", async (importOriginal) => {
  const importedModule = await importOriginal();
  const actual =
    typeof importedModule === "object" && importedModule !== null
      ? importedModule
      : {};
  return {
    ...actual,
    calc: vi.fn<typeof calc>().mockReturnValue({
      data: [120.5, -1.2, 1.01, 0, 0, 0],
      error: "",
      flag: 258,
    }),
    nod_aps_ut: vi.fn<typeof nod_aps_ut>().mockReturnValue({
      data: {
        perihelion: [90, 0, 0, 0, 0, 0],
      } as never,
      error: "",
      flag: 258,
    }),
    set_topo: vi.fn<typeof set_topo>(),
  };
});

vi.mock("../../ephemeris.constants", async (importOriginal) => {
  const importedModule = await importOriginal();
  const actual =
    typeof importedModule === "object" && importedModule !== null
      ? importedModule
      : {};
  return {
    ...actual,
    swissEphemerisConstantByNode: {
      "lunar apogee": 22,
      "lunar perigee": null,
      "north lunar node": null,
      "south lunar node": 11,
    },
  };
});

import {
  EphemerisUnavailableError,
  SWISS_EPHEMERIS_FLAGS,
} from "../../ephemeris.constants";
import { EphemerisConstantsService } from "../constants-lookup/ephemeris-constants.service";
import { MathService } from "../math/math.service";
import { EphemerisResultService } from "../results/ephemeris-result.service";
import { EphemerisTimeService } from "../time/ephemeris-time.service";

import { EphemerisCoordinateService } from "./ephemeris-coordinate.service";

describe(EphemerisCoordinateService, () => {
  const constantsService = {
    assertSwissEphemerisResult: vi.fn<
      EphemerisConstantsService["assertSwissEphemerisResult"]
    >((result, subject) => {
      new EphemerisConstantsService().assertSwissEphemerisResult(
        result,
        subject,
      );
    }),
    getSwissEphemerisConstantForBody: vi
      .fn<EphemerisConstantsService["getSwissEphemerisConstantForBody"]>()
      .mockReturnValue(0),
  };
  const timeService = {
    dateToJulianDays: vi
      .fn<EphemerisTimeService["dateToJulianDays"]>()
      .mockReturnValue({
        julianDayEphemerisTime: 2_460_395.5,
        julianDayUniversalTime: 2_460_395.499_306,
      }),
    generateMinutes: vi.fn<
      (start: moment.Moment, end: moment.Moment) => Iterable<moment.Moment>
    >((start: moment.Moment, end: moment.Moment) => {
      const values: moment.Moment[] = [];
      let current = start.clone();
      while (current.valueOf() <= end.valueOf()) {
        values.push(current.clone());
        current = current.clone().add(1, "minute");
      }
      return values;
    }),
  };
  const mathService = createMock<MathService>();
  vi.mocked(mathService.normalizeDegrees).mockImplementation(
    (degree: number) => degree,
  );

  let service: EphemerisCoordinateService;

  const testingModuleOptions = {
    providers: [
      { provide: EphemerisConstantsService, useValue: constantsService },
      { provide: MathService, useValue: mathService },
      { provide: EphemerisTimeService, useValue: timeService },
      EphemerisResultService,
    ],
  };

  beforeAll(async () => {
    const { instance } = await buildTestingModule(
      EphemerisCoordinateService,
      testingModuleOptions,
    );

    service = instance;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      EphemerisCoordinateService,
      testingModuleOptions,
    );

    expect(instance).toBeInstanceOf(EphemerisCoordinateService);
  });

  it("throws when a node has no Swiss Ephemeris constant", () => {
    expect(() =>
      service.computeNodeBodyMinutes({
        body: "north lunar node",
        end: moment.utc("2024-03-21T00:00:00.000Z"),
        start: moment.utc("2024-03-21T00:00:00.000Z"),
      }),
    ).toThrow(
      "No Swiss Ephemeris constant configured for node: north lunar node",
    );
  });

  it("throws when a regular node calculation fell back to the built-in ephemeris", () => {
    vi.mocked(calc).mockReturnValueOnce({
      data: [10, 0, 0, 0, 0, 0],
      error: "SwissEph file 'sepl_18.se1' not found\nusing Moshier eph.; ",
      flag: constants.SEFLG_MOSEPH | constants.SEFLG_SPEED,
    } as never);

    expect(() =>
      service.computeNodeBodyMinutes({
        body: "south lunar node",
        end: moment.utc("2024-03-21T00:00:00.000Z"),
        start: moment.utc("2024-03-21T00:00:00.000Z"),
      }),
    ).toThrow(EphemerisUnavailableError);
  });

  it("throws when a regular node calculation fails", () => {
    vi.mocked(calc).mockReturnValueOnce({
      data: [0, 0, 0, 0, 0, 0],
      error: "calc failed",
      flag: -1,
    } as never);

    expect(() =>
      service.computeNodeBodyMinutes({
        body: "south lunar node",
        end: moment.utc("2024-03-21T00:00:00.000Z"),
        start: moment.utc("2024-03-21T00:00:00.000Z"),
      }),
    ).toThrow("calc failed for south lunar node: calc failed");
  });

  describe("computeNodeBodyMinutes", () => {
    const instant = moment.utc("2024-03-21T00:00:00.000Z");

    it("reads the lunar perigee from the osculating perihelion", () => {
      const result = service.computeNodeBodyMinutes({
        body: "lunar perigee",
        end: instant,
        start: instant,
      });

      expect(result[instant.toISOString()]).toStrictEqual({
        latitude: 0,
        longitude: 90,
      });
    });

    it("throws when the lunar perigee calculation fails", () => {
      vi.mocked(nodApsUt).mockReturnValueOnce({
        data: { perihelion: [0, 0, 0, 0, 0, 0] } as never,
        error: "nod failed",
        flag: -1,
      });

      expect(() =>
        service.computeNodeBodyMinutes({
          body: "lunar perigee",
          end: instant,
          start: instant,
        }),
      ).toThrow("nod_aps_ut failed for lunar perigee: nod failed");
    });

    it("offsets the south lunar node by 180 degrees", () => {
      const result = service.computeNodeBodyMinutes({
        body: "south lunar node",
        end: instant,
        start: instant,
      });

      expect(result[instant.toISOString()]?.longitude).toBe(300.5);
    });

    it("leaves other nodes at their computed longitude", () => {
      const result = service.computeNodeBodyMinutes({
        body: "lunar apogee",
        end: instant,
        start: instant,
      });

      expect(result[instant.toISOString()]?.longitude).toBe(120.5);
    });
  });

  describe("getTopocentricBodyCoordinates", () => {
    it("computes the position seen from the observer, not from Earth's center", () => {
      const result = service.getTopocentricBodyCoordinates({
        body: "moon",
        julianDayEphemerisTime: 2_460_395.5,
        observerLatitude: 39.949_309,
        observerLongitude: -75.171_69,
      });

      expect(set_topo).toHaveBeenCalledWith(-75.171_69, 39.949_309, 0);
      expect(calc).toHaveBeenLastCalledWith(
        2_460_395.5,
        0,
        SWISS_EPHEMERIS_FLAGS | constants.SEFLG_TOPOCTR,
      );
      expect(result).toStrictEqual({
        distance: 1.01,
        distanceSpeed: 0,
        latitude: -1.2,
        longitude: 120.5,
      });
    });

    it("throws when the topocentric calculation fails", () => {
      vi.mocked(calc).mockReturnValueOnce({
        data: [0, 0, 0, 0, 0, 0],
        error: "calc failed",
        flag: -1,
      } as never);

      expect(() =>
        service.getTopocentricBodyCoordinates({
          body: "moon",
          julianDayEphemerisTime: 2_460_395.5,
          observerLatitude: 39.949_309,
          observerLongitude: -75.171_69,
        }),
      ).toThrow("calc failed for moon: calc failed");
    });
  });
});
