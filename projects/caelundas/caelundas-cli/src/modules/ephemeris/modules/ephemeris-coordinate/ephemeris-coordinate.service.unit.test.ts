import { createMock } from "@golevelup/ts-vitest";
import moment from "moment-timezone";
import {
  calc,
  constants,
  type nod_aps_ut,
  nod_aps_ut as nodApsUt,
  set_topo,
} from "sweph";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

// Few enough orbits to fill the cache in a moment.
vi.mock("./ephemeris-coordinate.constants", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ORBIT_CACHE_LIMIT: 20,
}));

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
    swissEphemerisConstantByCalculatedPoint: {
      "lunar apogee": 22,
      "mean lunar node": 33,
      "south lunar node": 11,
    },
  };
});

// The real limit takes seconds to fill through mocks.
vi.mock("./ephemeris-coordinate.constants", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  COORDINATES_CACHE_LIMIT: 3,
  ORBIT_CACHE_LIMIT: 3,
}));

import {
  EphemerisUnavailableError,
  SWISS_EPHEMERIS_FLAGS,
} from "../../ephemeris.constants";
import { EphemerisConstantsService } from "../ephemeris-constants/ephemeris-constants.service";
import { EphemerisTimeService } from "../ephemeris-time/ephemeris-time.service";
import { JULIAN_DAY_J2000 } from "../math/math.constants";
import { MathService } from "../math/math.service";

import {
  COORDINATES_CACHE_LIMIT,
  ORBIT_CACHE_LIMIT,
} from "./ephemeris-coordinate.constants";
import { EphemerisCoordinateService } from "./ephemeris-coordinate.service";

import type { CalculatedPoint } from "../../ephemeris.types";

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
    isCalculatedPoint: vi.fn<(body: string) => boolean>((body) =>
      new EphemerisConstantsService().isCalculatedPoint(body),
    ),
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
    toEphemerisTimestamp: vi.fn<EphemerisTimeService["toEphemerisTimestamp"]>(
      (minute) => new EphemerisTimeService().toEphemerisTimestamp(minute),
    ),
  };
  const mathService = createMock<MathService>();
  vi.mocked(mathService.normalizeDegrees).mockImplementation(
    (degree: number) => ((degree % 360) + 360) % 360,
  );
  vi.mocked(mathService.getPrecessedEclipticPosition).mockImplementation(
    (precession) => new MathService().getPrecessedEclipticPosition(precession),
  );

  let service: EphemerisCoordinateService;

  const testingModuleOptions = {
    providers: [
      { provide: EphemerisConstantsService, useValue: constantsService },
      { provide: MathService, useValue: mathService },
      { provide: EphemerisTimeService, useValue: timeService },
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
      Object.values(
        service.computeBodyMinutes({
          body: "north lunar node",
          end: moment.utc("2024-03-21T00:00:00.000Z"),
          start: moment.utc("2024-03-21T00:00:00.000Z"),
        }),
      ),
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
      Object.values(
        service.computeBodyMinutes({
          body: "south lunar node",
          end: moment.utc("2024-03-21T00:00:00.000Z"),
          start: moment.utc("2024-03-21T00:00:00.000Z"),
        }),
      ),
    ).toThrow(EphemerisUnavailableError);
  });

  it("throws when a regular node calculation fails", () => {
    vi.mocked(calc).mockReturnValueOnce({
      data: [0, 0, 0, 0, 0, 0],
      error: "calc failed",
      flag: -1,
    } as never);

    expect(() =>
      Object.values(
        service.computeBodyMinutes({
          body: "south lunar node",
          end: moment.utc("2024-03-21T00:00:00.000Z"),
          start: moment.utc("2024-03-21T00:00:00.000Z"),
        }),
      ),
    ).toThrow("calc failed for south lunar node: calc failed");
  });

  describe("computeBodyMinutes of a calculated point", () => {
    const instant = moment.utc("2024-03-21T00:00:00.000Z");

    it("reads the lunar perigee from the osculating perihelion", () => {
      const result = service.computeBodyMinutes({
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
        Object.values(
          service.computeBodyMinutes({
            body: "lunar perigee",
            end: instant,
            start: instant,
          }),
        ),
      ).toThrow("nod_aps_ut failed for lunar perigee: nod failed");
    });

    it("offsets the south lunar node by 180 degrees", () => {
      const result = service.computeBodyMinutes({
        body: "south lunar node",
        end: instant,
        start: instant,
      });

      expect(result[instant.toISOString()]?.longitude).toBe(300.5);
    });

    it("leaves other nodes at their computed longitude", () => {
      const result = service.computeBodyMinutes({
        body: "lunar apogee",
        end: instant,
        start: instant,
      });

      expect(result[instant.toISOString()]?.longitude).toBe(120.5);
    });
  });

  describe("getTrueObliquity", () => {
    const instant = moment.utc("2024-03-21T00:00:00.000Z");

    it("reads the true obliquity from the nutation calculation", () => {
      vi.mocked(calc).mockReturnValueOnce({
        data: [23.438_6, 23.436_4, 0, 0, 0, 0],
        error: "",
        flag: 0,
      } as never);

      expect(service.getTrueObliquity(instant)).toBe(23.438_6);
      expect(calc).toHaveBeenLastCalledWith(
        2_460_395.5,
        constants.SE_ECL_NUT,
        0,
      );
    });

    it("throws when the calculation fails", () => {
      vi.mocked(calc).mockReturnValueOnce({
        data: [0, 0, 0, 0, 0, 0],
        error: "no nutation",
        flag: -1,
      } as never);

      expect(() => service.getTrueObliquity(instant)).toThrow(
        "calc failed for the obliquity: no nutation",
      );
    });
  });

  describe("computeBodyMinutes", () => {
    const range = {
      body: "mars",
      end: moment.utc("2024-03-21T00:02:00.000Z"),
      start: moment.utc("2024-03-21T00:00:00.000Z"),
    } as const;

    it("computes a minute when it is read, and only once", () => {
      vi.mocked(calc).mockClear();
      const ephemeris = service.computeBodyMinutes(range);

      expect(calc).not.toHaveBeenCalled();

      const first = ephemeris["2024-03-21T00:01:00.000Z"];

      expect(first).toBeDefined();
      expect(ephemeris["2024-03-21T00:01:00.000Z"]).toBe(first);
      expect(calc).toHaveBeenCalledTimes(1);
    });

    it("lists every minute, and none outside the range", () => {
      const ephemeris = service.computeBodyMinutes(range);

      expect(Object.keys(ephemeris)).toStrictEqual([
        "2024-03-21T00:00:00.000Z",
        "2024-03-21T00:01:00.000Z",
        "2024-03-21T00:02:00.000Z",
      ]);
      expect(ephemeris["2024-03-21T00:03:00.000Z"]).toBeUndefined();
    });

    it("keeps the minutes not yet read when it is copied", () => {
      const copy = { ...service.computeBodyMinutes(range) };

      expect(copy["2024-03-21T00:02:00.000Z"]?.longitude).toBeTypeOf("number");
    });
  });

  describe("getCoordinatesAt", () => {
    const minute = moment.utc("2024-03-21T00:00:00.000Z");

    it("reads the same position as the ephemeris of a range", () => {
      const ephemeris = service.computeBodyMinutes({
        body: "mars",
        end: minute,
        start: minute,
      });

      expect(service.getCoordinatesAt("mars", minute)).toStrictEqual(
        ephemeris["2024-03-21T00:00:00.000Z"],
      );
    });

    it("computes a body's minute once, and again after the cache was full", () => {
      service.getCoordinatesAt("venus", minute);
      vi.mocked(calc).mockClear();
      service.getCoordinatesAt("venus", minute.clone());

      expect(calc).not.toHaveBeenCalled();

      for (let offset = 1; offset <= COORDINATES_CACHE_LIMIT; offset += 1) {
        service.getCoordinatesAt(
          "venus",
          minute.clone().add(offset, "minutes"),
        );
      }
      vi.mocked(calc).mockClear();
      service.getCoordinatesAt("venus", minute);

      expect(calc).toHaveBeenCalledTimes(1);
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
  describe("orbital points", () => {
    const elements = {
      aphelion: [280, 2, 3, 0, 0, 0],
      ascending: [10, 0.1, 1, 0, 0, 0],
      descending: [190, -0.1, 1, 0, 0, 0],
      perihelion: [100, 1, 2, 0, 0, 0],
    };
    let orbitalService: EphemerisCoordinateService;
    let julianDayUniversalTime = 2_470_000.5;

    const coordinateOf = (
      body: CalculatedPoint,
    ): { latitude: number; longitude: number } => {
      const instant = moment.utc("2030-01-01T00:00:00.000Z");
      julianDayUniversalTime += 1;
      vi.mocked(timeService.dateToJulianDays).mockReturnValueOnce({
        julianDayEphemerisTime: julianDayUniversalTime,
        julianDayUniversalTime,
      });
      vi.mocked(nodApsUt).mockReturnValueOnce({
        data: elements as never,
        error: "",
        flag: 0,
      });
      const result = orbitalService.computeBodyMinutes({
        body,
        end: instant,
        start: instant,
      });
      return (
        result[instant.toISOString()] ?? {
          latitude: Number.NaN,
          longitude: Number.NaN,
        }
      );
    };

    beforeEach(async () => {
      const { instance } = await buildTestingModule(
        EphemerisCoordinateService,
        testingModuleOptions,
      );

      orbitalService = instance;
    });

    it("reads a planet's north and south nodes from its ascending and descending nodes", () => {
      expect(coordinateOf("mars north node")).toStrictEqual({
        latitude: 0.1,
        longitude: 10,
      });
      expect(nodApsUt).toHaveBeenLastCalledWith(
        julianDayUniversalTime,
        constants.SE_MARS,
        SWISS_EPHEMERIS_FLAGS,
        constants.SE_NODBIT_OSCU_BAR,
      );
      expect(coordinateOf("mars south node").longitude).toBe(190);
    });

    it("reads a planet's perihelion and aphelion from its barycentric orbit", () => {
      expect(coordinateOf("saturn perihelion")).toStrictEqual({
        latitude: 1,
        longitude: 100,
      });
      expect(nodApsUt).toHaveBeenLastCalledWith(
        julianDayUniversalTime,
        constants.SE_SATURN,
        SWISS_EPHEMERIS_FLAGS,
        constants.SE_NODBIT_OSCU_BAR,
      );
      expect(coordinateOf("saturn aphelion").longitude).toBe(280);
    });

    it("reads a planet's empty focus from the focal point of its orbit", () => {
      expect(coordinateOf("pluto empty focus").longitude).toBe(280);
      expect(nodApsUt).toHaveBeenLastCalledWith(
        julianDayUniversalTime,
        constants.SE_PLUTO,
        SWISS_EPHEMERIS_FLAGS,
        constants.SE_NODBIT_OSCU_BAR | constants.SE_NODBIT_FOPOINT,
      );
    });

    it("reads the Earth's apsides from the Sun's osculating orbit", () => {
      expect(coordinateOf("earth perihelion").longitude).toBe(100);
      expect(nodApsUt).toHaveBeenLastCalledWith(
        julianDayUniversalTime,
        constants.SE_SUN,
        SWISS_EPHEMERIS_FLAGS,
        constants.SE_NODBIT_OSCU,
      );
      expect(coordinateOf("earth aphelion").longitude).toBe(280);
    });

    it("throws when an orbital point calculation fails", () => {
      vi.mocked(nodApsUt).mockReturnValueOnce({
        data: elements as never,
        error: "nod failed",
        flag: -1,
      });
      const instant = moment.utc("2030-01-01T00:00:00.000Z");

      expect(() =>
        Object.values(
          orbitalService.computeBodyMinutes({
            body: "venus north node",
            end: instant,
            start: instant,
          }),
        ),
      ).toThrow("nod_aps_ut failed for venus north node: nod failed");
    });

    it("computes an orbit again once the cache was full", () => {
      vi.mocked(nodApsUt).mockReturnValue({
        data: elements as never,
        error: "",
        flag: 0,
      });
      const read = (day: number): void => {
        vi.mocked(timeService.dateToJulianDays).mockReturnValue({
          julianDayEphemerisTime: day,
          julianDayUniversalTime: day,
        });
        const instant = moment.utc("2030-01-01T00:00:00.000Z");
        Object.values(
          orbitalService.computeBodyMinutes({
            body: "mars north node",
            end: instant,
            start: instant,
          }),
        );
      };
      read(2_500_000);
      vi.mocked(nodApsUt).mockClear();
      read(2_500_000);

      expect(nodApsUt).not.toHaveBeenCalled();

      for (let offset = 1; offset <= ORBIT_CACHE_LIMIT; offset += 1) {
        read(2_500_000 + offset);
      }
      vi.mocked(nodApsUt).mockClear();
      read(2_500_000);

      expect(nodApsUt).toHaveBeenCalledTimes(1);
    });

    it("computes the mean lunar node with calc, as an analytical result", () => {
      vi.mocked(calc).mockReturnValueOnce({
        data: [77, 0, 0, 0, 0, 0],
        error: "",
        flag: constants.SEFLG_MOSEPH | constants.SEFLG_SPEED,
      } as never);
      const instant = moment.utc("2030-01-01T00:00:00.000Z");
      const result = orbitalService.computeBodyMinutes({
        body: "mean lunar node",
        end: instant,
        start: instant,
      });

      expect(result[instant.toISOString()]?.longitude).toBe(77);
    });
  });

  describe("deep-sky points", () => {
    const julianDayOfYear = (year: number): number =>
      JULIAN_DAY_J2000 + (year - 2000) * 365.25;
    let deepSkyService: EphemerisCoordinateService;

    const coordinateAt = (
      body: CalculatedPoint,
      julianDayEphemerisTime: number,
    ): { latitude: number; longitude: number } => {
      const instant = moment.utc("2030-01-01T00:00:00.000Z");
      vi.mocked(timeService.dateToJulianDays).mockReturnValueOnce({
        julianDayEphemerisTime,
        julianDayUniversalTime: julianDayEphemerisTime,
      });
      const result = deepSkyService.computeBodyMinutes({
        body,
        end: instant,
        start: instant,
      });
      return (
        result[instant.toISOString()] ?? {
          latitude: Number.NaN,
          longitude: Number.NaN,
        }
      );
    };

    beforeEach(async () => {
      const { instance } = await buildTestingModule(
        EphemerisCoordinateService,
        testingModuleOptions,
      );

      deepSkyService = instance;
    });

    it.each([
      ["galactic center", 266.852, -5.608],
      ["great attractor", 253.951, -38.915],
      ["supergalactic center", 182.059, 14.417],
      ["solar apex", 280.146, 53.193],
      ["shapley attractor", 211.098, -19.505],
      ["cmb dipole apex", 171.833, -11.379],
      ["galactic north pole", 180.022, 29.811],
      ["dipole repeller", 336.491, -2.013],
      ["andromeda galaxy", 27.848, 33.349],
      ["pleiades", 59.976, 4.066],
      ["orion nebula", 82.984, -28.68],
      ["crab nebula", 84.098, -1.294],
    ] as const)(
      "places %s at its J2000 ecliptic position",
      (body, longitude, latitude) => {
        const result = coordinateAt(body, JULIAN_DAY_J2000);

        expect(result.longitude).toBeCloseTo(longitude, 1);
        expect(result.latitude).toBeCloseTo(latitude, 1);
      },
    );

    it("advances the Galactic Center by general precession, about 50.3 arcseconds a year", () => {
      const advance =
        coordinateAt("galactic center", julianDayOfYear(2027)).longitude -
        coordinateAt("galactic center", julianDayOfYear(2026)).longitude;

      expect(advance * 3600).toBeCloseTo(50.3, 0);
    });

    it("puts the Galactic Center in late Sagittarius of 2026", () => {
      expect(
        coordinateAt("galactic center", julianDayOfYear(2026)).longitude,
      ).toBeCloseTo(267.22, 1);
    });
  });
});
