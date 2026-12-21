import { createMock, type DeepMocked } from "@golevelup/ts-vitest";
import moment from "moment-timezone";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { EphemerisDownloadService } from "../ephemeris-download/ephemeris-download.service";

import { EphemerisService } from "./ephemeris.service";
import { EphemerisAggregationService } from "./modules/ephemeris-aggregation/ephemeris-aggregation.service";
import { EphemerisConstantsService } from "./modules/ephemeris-constants/ephemeris-constants.service";
import { EphemerisCoordinateService } from "./modules/ephemeris-coordinate/ephemeris-coordinate.service";
import { EphemerisHorizonService } from "./modules/ephemeris-horizon/ephemeris-horizon.service";
import { EphemerisPhenomenaService } from "./modules/ephemeris-phenomena/ephemeris-phenomena.service";
import { EphemerisTimeService } from "./modules/ephemeris-time/ephemeris-time.service";

import type * as EphemerisConstantsModule from "./ephemeris.constants";
import type {
  AzimuthElevationEphemeris,
  CoordinateEphemeris,
  DistanceEphemeris,
  EphemerisEntries,
  EphemerisFeatureSets,
  IlluminationEphemeris,
  JulianDays,
} from "./ephemeris.types";
import type { Moment } from "moment-timezone";

vi.mock("./ephemeris.constants", async (importOriginal) => {
  const original = await importOriginal<typeof EphemerisConstantsModule>();
  return {
    ...original,
    initializeSwissEphemeris: vi.fn<() => void>(),
  };
});

describe(EphemerisService, () => {
  let service: EphemerisService;
  let ephemerisAggregationService: DeepMocked<EphemerisAggregationService>;
  let ephemerisCoordinateService: DeepMocked<EphemerisCoordinateService>;
  let ephemerisHorizonService: DeepMocked<EphemerisHorizonService>;
  let ephemerisPhenomenaService: DeepMocked<EphemerisPhenomenaService>;

  const downloadMock = {
    assertEphemerisFilesPresent: vi.fn<() => void>(),
    resolveEphemerisDirectory: vi.fn<() => string>(() => "/ephemeris"),
  };

  const testingModuleOptions = {
    providers: [
      {
        provide: EphemerisAggregationService,
        useValue: createMock<EphemerisAggregationService>({
          accumulateBodyEphemeris:
            vi.fn<
              (args: {
                allEntries: EphemerisEntries;
                body: string;
                end: Moment;
                featureSets: EphemerisFeatureSets;
                observerLatitude: number;
                observerLongitude: number;
                start: Moment;
              }) => void
            >(),
          buildEphemerisEntries: vi
            .fn<() => EphemerisEntries>()
            .mockReturnValue({
              azimuthEntries: [],
              coordinateEntries: [],
              distanceEntries: [],
              illuminationEntries: [],
            }),
          buildEphemerisFeatureSets: vi
            .fn<
              (args: {
                azimuthElevationBodies: string[];
                distanceBodies: string[];
                illuminationBodies: string[];
              }) => EphemerisFeatureSets
            >()
            .mockReturnValue({
              azimuthElevationSet: new Set(["sun"]),
              distanceSet: new Set(["sun"]),
              illuminationSet: new Set(["sun"]),
            }),
          entriesToEphemerides: vi
            .fn<
              (allEntries: EphemerisEntries) => {
                azimuthElevationEphemerisByBody: Record<
                  string,
                  AzimuthElevationEphemeris
                >;
                coordinateEphemerisByBody: Record<string, CoordinateEphemeris>;
                distanceEphemerisByBody: Record<string, DistanceEphemeris>;
                illuminationEphemerisByBody: Record<
                  string,
                  IlluminationEphemeris
                >;
              }
            >()
            .mockReturnValue({
              azimuthElevationEphemerisByBody: {},
              coordinateEphemerisByBody: {},
              distanceEphemerisByBody: {},
              illuminationEphemerisByBody: {},
            }),
        }),
      },
      {
        provide: EphemerisCoordinateService,
        useValue: createMock<EphemerisCoordinateService>({
          computeBodyCoordinate: vi
            .fn<
              (
                body: string,
                julianDayEphemerisTime: number,
              ) => { latitude: number; longitude: number }
            >()
            .mockReturnValue({ latitude: -1.2, longitude: 120.5 }),
          computeDistanceForBody: vi
            .fn<
              (args: {
                body: string;
                end: Moment;
                start: Moment;
              }) => DistanceEphemeris
            >()
            .mockReturnValue({
              "2024-03-21T00:00:00.000Z": {
                distance: 1.01,
                distanceSpeed: 0,
              },
            }),
          computeNodeBodyMinutes: vi
            .fn<
              (args: {
                body: string;
                end: Moment;
                start: Moment;
              }) => CoordinateEphemeris
            >()
            .mockReturnValue({
              "2024-03-21T00:00:00.000Z": { latitude: 0, longitude: 45 },
            }),
        }),
      },
      {
        provide: EphemerisConstantsService,
        useValue: createMock<EphemerisConstantsService>({
          isNode: vi.fn<(body: string) => boolean>(
            (body: string) => body.includes("node") || body === "lunar perigee",
          ),
        }),
      },
      { provide: EphemerisDownloadService, useValue: downloadMock },
      {
        provide: EphemerisHorizonService,
        useValue: createMock<EphemerisHorizonService>({
          computeAzimuthElevationForBody: vi
            .fn<
              (args: {
                body: string;
                end: Moment;
                observerLatitude: number;
                observerLongitude: number;
                start: Moment;
              }) => AzimuthElevationEphemeris
            >()
            .mockReturnValue({
              "2024-03-21T00:00:00.000Z": {
                azimuth: 180,
                eclipticLatitude: 0,
                eclipticLongitude: 0,
                elevation: 44.8,
                semidiameter: 0.27,
                trueElevation: 44.8,
              },
            }),
        }),
      },
      {
        provide: EphemerisPhenomenaService,
        useValue: createMock<EphemerisPhenomenaService>({
          computeIlluminationForBody: vi
            .fn<
              (args: {
                body: string;
                end: Moment;
                start: Moment;
              }) => IlluminationEphemeris
            >()
            .mockReturnValue({
              "2024-03-21T00:00:00.000Z": {
                illumination: 75,
                magnitude: 0,
                phaseAngle: 0,
              },
            }),
        }),
      },
      {
        provide: EphemerisTimeService,
        useValue: createMock<EphemerisTimeService>({
          dateToJulianDays: vi
            .fn<(date: Moment) => JulianDays>()
            .mockReturnValue({
              julianDayEphemerisTime: 2_460_395.5,
              julianDayUniversalTime: 2_460_395.499_306,
            }),
          generateMinutes: vi.fn<
            (
              start: moment.Moment,
              end: moment.Moment,
            ) => Iterable<moment.Moment>
          >((start: moment.Moment, end: moment.Moment) => {
            const values: moment.Moment[] = [];
            let current = start.clone();
            while (current.valueOf() <= end.valueOf()) {
              values.push(current.clone());
              current = current.clone().add(1, "minute");
            }
            return values;
          }),
          toEphemerisTimestamp: vi.fn<(minute: Moment) => string>((minute) =>
            new EphemerisTimeService().toEphemerisTimestamp(minute),
          ),
        }),
      },
    ],
  };

  beforeAll(async () => {
    const { instance, module } = await buildTestingModule(
      EphemerisService,
      testingModuleOptions,
    );

    service = instance;
    ephemerisAggregationService = module.get(EphemerisAggregationService);
    ephemerisPhenomenaService = module.get(EphemerisPhenomenaService);
    ephemerisHorizonService = module.get(EphemerisHorizonService);
    ephemerisCoordinateService = module.get(EphemerisCoordinateService);
  });

  describe("accessors", () => {
    it("returns azimuth/elevation values", () => {
      const ephemeris: AzimuthElevationEphemeris = {
        "2024-03-21T00:00:00.000Z": {
          azimuth: 180,
          eclipticLatitude: 0,
          eclipticLongitude: 0,
          elevation: 44.8,
          semidiameter: 0.27,
          trueElevation: 44.8,
        },
      };

      expect(
        service.getAzimuthElevationFromEphemeris(
          ephemeris,
          "2024-03-21T00:00:00.000Z",
          "azimuth",
        ),
      ).toBe(180);
    });

    it("returns true elevation and semidiameter values", () => {
      const ephemeris: AzimuthElevationEphemeris = {
        "2024-03-21T00:00:00.000Z": {
          azimuth: 180,
          eclipticLatitude: 0,
          eclipticLongitude: 0,
          elevation: 44.8,
          semidiameter: 0.27,
          trueElevation: 44.79,
        },
      };

      expect(
        service.getAzimuthElevationFromEphemeris(
          ephemeris,
          "2024-03-21T00:00:00.000Z",
          "trueElevation",
        ),
      ).toBe(44.79);
      expect(
        service.getAzimuthElevationFromEphemeris(
          ephemeris,
          "2024-03-21T00:00:00.000Z",
          "semidiameter",
        ),
      ).toBe(0.27);
    });

    it("returns topocentric ecliptic latitude and longitude, not the elevation", () => {
      const ephemeris: AzimuthElevationEphemeris = {
        "2024-03-21T00:00:00.000Z": {
          azimuth: 180,
          eclipticLatitude: -0.4,
          eclipticLongitude: 359.9,
          elevation: 44.8,
          semidiameter: 0.27,
          trueElevation: 44.79,
        },
      };

      expect(
        service.getAzimuthElevationFromEphemeris(
          ephemeris,
          "2024-03-21T00:00:00.000Z",
          "eclipticLongitude",
        ),
      ).toBe(359.9);
      expect(
        service.getAzimuthElevationFromEphemeris(
          ephemeris,
          "2024-03-21T00:00:00.000Z",
          "eclipticLatitude",
        ),
      ).toBe(-0.4);
    });

    it("returns coordinate values", () => {
      const ephemeris: CoordinateEphemeris = {
        "2024-03-21T00:00:00.000Z": { latitude: -1.2, longitude: 120.5 },
      };

      expect(
        service.getCoordinateFromEphemeris(
          ephemeris,
          "2024-03-21T00:00:00.000Z",
          "longitude",
        ),
      ).toBe(120.5);
    });

    it("returns distance values", () => {
      const ephemeris: DistanceEphemeris = {
        "2024-03-21T00:00:00.000Z": { distance: 1.01, distanceSpeed: 0 },
      };

      expect(
        service.getDistanceFromEphemeris(
          ephemeris,
          "2024-03-21T00:00:00.000Z",
          "distance",
        ),
      ).toBe(1.01);
    });

    it("returns illumination values", () => {
      const ephemeris: IlluminationEphemeris = {
        "2024-03-21T00:00:00.000Z": {
          illumination: 75,
          magnitude: 0,
          phaseAngle: 0,
        },
      };

      expect(
        service.getIlluminationFromEphemeris(
          ephemeris,
          "2024-03-21T00:00:00.000Z",
          "illumination",
        ),
      ).toBe(75);
    });

    it("throws when accessor timestamp is missing", () => {
      expect(() =>
        service.getCoordinateFromEphemeris({}, "missing", "longitude"),
      ).toThrow("Missing longitude at missing");
    });

    it("throws when azimuth/elevation accessor timestamp is missing", () => {
      expect(() =>
        service.getAzimuthElevationFromEphemeris({}, "missing", "elevation"),
      ).toThrow("Missing elevation at missing");
    });

    it("throws when distance accessor timestamp is missing", () => {
      expect(() =>
        service.getDistanceFromEphemeris({}, "missing", "distance"),
      ).toThrow("Missing distance at missing");
    });

    it("throws when distance speed is absent", () => {
      expect(() =>
        service.getDistanceSpeedFromEphemeris({}, "missing"),
      ).toThrow("Missing distance speed at missing");
    });

    it("throws when magnitude or phase angle is absent", () => {
      expect(() =>
        service.getMagnitudeFromEphemeris({}, "missing", "magnitude"),
      ).toThrow("Missing magnitude at missing");
      expect(() =>
        service.getPhaseAngleFromEphemeris({}, "missing", "phase angle"),
      ).toThrow("Missing phase angle at missing");
    });

    it("throws when illumination accessor timestamp is missing", () => {
      expect(() =>
        service.getIlluminationFromEphemeris({}, "missing", "illumination"),
      ).toThrow("Missing illumination at missing");
    });
  });

  describe("verifyFiles", () => {
    it("checks that the data files are present", () => {
      service.verifyFiles();

      expect(downloadMock.assertEphemerisFilesPresent).toHaveBeenCalledWith();
    });

    it("lets the error for missing files through", () => {
      downloadMock.assertEphemerisFilesPresent.mockImplementationOnce(() => {
        throw new Error("files are missing");
      });

      expect(() => {
        service.verifyFiles();
      }).toThrow("files are missing");
    });
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      EphemerisService,
      testingModuleOptions,
    );

    expect(instance).toBeInstanceOf(EphemerisService);
  });

  describe("facade delegation", () => {
    it("delegates computeAllEphemerides to aggregation service", () => {
      service.computeAllEphemerides({
        azimuthElevationBodies: ["sun"],
        coordinateBodies: ["sun"],
        coordinates: [-74.006, 40.7128],
        distanceBodies: ["sun"],
        end: moment.utc("2024-03-21T00:01:00.000Z"),
        illuminationBodies: ["sun"],
        start: moment.utc("2024-03-21T00:00:00.000Z"),
      });

      expect(
        ephemerisAggregationService.buildEphemerisFeatureSets,
      ).toHaveBeenCalledWith({
        azimuthElevationBodies: ["sun"],
        distanceBodies: ["sun"],
        illuminationBodies: ["sun"],
      });
      expect(
        ephemerisAggregationService.accumulateBodyEphemeris,
      ).toHaveBeenCalledWith(
        expect.objectContaining({
          body: "sun",
          end: moment.utc("2024-03-21T00:01:00.000Z"),
          featureSets: {
            azimuthElevationSet: new Set(["sun"]),
            distanceSet: new Set(["sun"]),
            illuminationSet: new Set(["sun"]),
          },
          observerLatitude: 40.7128,
          observerLongitude: -74.006,
          start: moment.utc("2024-03-21T00:00:00.000Z"),
        }),
      );
      expect(
        ephemerisAggregationService.entriesToEphemerides,
      ).toHaveBeenCalledWith({
        azimuthEntries: [],
        coordinateEntries: [],
        distanceEntries: [],
        illuminationEntries: [],
      });
    });

    it("delegates azimuth/elevation by body to horizon service", () => {
      const result = service.getAzimuthElevationEphemerisByBody({
        bodies: ["sun"],
        coordinates: [-74.006, 40.7128],
        end: moment.utc("2024-03-21T00:01:00.000Z"),
        start: moment.utc("2024-03-21T00:00:00.000Z"),
        timezone: "UTC",
      });

      expect(
        ephemerisHorizonService.computeAzimuthElevationForBody,
      ).toHaveBeenCalledWith({
        body: "sun",
        end: moment.utc("2024-03-21T00:01:00.000Z"),
        observerLatitude: 40.7128,
        observerLongitude: -74.006,
        start: moment.utc("2024-03-21T00:00:00.000Z"),
      });
      expect(result.sun).toBeDefined();
    });

    it("delegates illumination by body to phenomena service", () => {
      const result = service.getIlluminationEphemerisByBody({
        bodies: ["moon"],
        coordinates: [-74.006, 40.7128],
        end: moment.utc("2024-03-21T00:01:00.000Z"),
        start: moment.utc("2024-03-21T00:00:00.000Z"),
        timezone: "UTC",
      });

      expect(
        ephemerisPhenomenaService.computeIlluminationForBody,
      ).toHaveBeenCalledWith({
        body: "moon",
        end: moment.utc("2024-03-21T00:01:00.000Z"),
        start: moment.utc("2024-03-21T00:00:00.000Z"),
      });
      expect(result.moon).toBeDefined();
    });

    it("delegates distance by body to coordinate service", () => {
      const result = service.getDistanceEphemerisByBody({
        bodies: ["sun"],
        end: moment.utc("2024-03-21T00:01:00.000Z"),
        start: moment.utc("2024-03-21T00:00:00.000Z"),
        timezone: "UTC",
      });

      expect(
        ephemerisCoordinateService.computeDistanceForBody,
      ).toHaveBeenCalledWith({
        body: "sun",
        end: moment.utc("2024-03-21T00:01:00.000Z"),
        start: moment.utc("2024-03-21T00:00:00.000Z"),
      });
      expect(result.sun).toBeDefined();
    });

    it("handles both node and non-node coordinate paths", () => {
      const result = service.getCoordinateEphemerisByBody({
        bodies: ["north lunar node", "sun"],
        end: moment.utc("2024-03-21T00:01:00.000Z"),
        start: moment.utc("2024-03-21T00:00:00.000Z"),
        timezone: "UTC",
      });

      expect(
        ephemerisCoordinateService.computeNodeBodyMinutes,
      ).toHaveBeenCalledWith({
        body: "north lunar node",
        end: moment.utc("2024-03-21T00:01:00.000Z"),
        start: moment.utc("2024-03-21T00:00:00.000Z"),
      });
      expect(
        ephemerisCoordinateService.computeBodyCoordinate,
      ).toHaveBeenCalledWith("sun", 2_460_395.5);
      expect(result["north lunar node"]).toBeDefined();
      expect(result.sun).toBeDefined();
    });

    it("getEphemerides delegates to computeAllEphemerides", () => {
      const spy = vi.spyOn(service, "computeAllEphemerides");
      service.getEphemerides({
        coordinates: [-74.006, 40.7128],
        end: moment.utc("2024-03-21T00:01:00.000Z"),
        start: moment.utc("2024-03-21T00:00:00.000Z"),
        timezone: "UTC",
      });

      expect(spy).toHaveBeenCalledWith({
        azimuthElevationBodies: ["sun", "moon"],
        coordinateBodies: [
          "jupiter",
          "mars",
          "mercury",
          "moon",
          "neptune",
          "pluto",
          "saturn",
          "sun",
          "uranus",
          "venus",
          "astraea",
          "ceres",
          "chiron",
          "eris",
          "gonggong",
          "haumea",
          "hebe",
          "hygiea",
          "ixion",
          "juno",
          "lilith",
          "makemake",
          "nessus",
          "orcus",
          "pallas",
          "pholus",
          "quaoar",
          "sedna",
          "typhon",
          "vesta",
          "lunar apogee",
          "lunar perigee",
          "north lunar node",
          "south lunar node",
        ],
        coordinates: [-74.006, 40.7128],
        distanceBodies: ["sun", "moon", "mercury", "venus", "mars"],
        end: moment.utc("2024-03-21T00:01:00.000Z"),
        illuminationBodies: ["mercury", "venus", "mars"],
        start: moment.utc("2024-03-21T00:00:00.000Z"),
      });
    });
  });

  describe("getEphemerides needs", () => {
    it("computes only the bodies and features it is given", () => {
      const spy = vi.spyOn(service, "computeAllEphemerides");
      const needs = {
        azimuthElevationBodies: ["sun" as const],
        coordinateBodies: ["sun" as const],
        distanceBodies: [],
        illuminationBodies: [],
      };

      service.getEphemerides({
        coordinates: [-74.006, 40.7128],
        end: moment.utc("2024-03-21T00:01:00.000Z"),
        needs,
        start: moment.utc("2024-03-21T00:00:00.000Z"),
        timezone: "UTC",
      });

      expect(spy).toHaveBeenCalledWith(expect.objectContaining(needs));
    });
  });

  describe("getLongitudesWindow", () => {
    it("returns previous/current/next longitude values", () => {
      const ephemeris: CoordinateEphemeris = {
        "2024-03-21T00:00:00.000Z": { latitude: 0, longitude: 10 },
        "2024-03-21T00:01:00.000Z": { latitude: 0, longitude: 20 },
        "2024-03-21T00:02:00.000Z": { latitude: 0, longitude: 30 },
      };

      const result = service.getLongitudesWindow({
        ephemeris,
        minute: moment.utc("2024-03-21T00:01:00.000Z"),
        next: moment.utc("2024-03-21T00:02:00.000Z"),
        previous: moment.utc("2024-03-21T00:00:00.000Z"),
      });

      expect(result).toStrictEqual({ current: 20, next: 30, previous: 10 });
    });
  });
});
