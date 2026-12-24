import moment from "moment-timezone";
import { constants, type nod_aps_ut, nod_aps_ut as nodApsUt } from "sweph";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

vi.mock("sweph", async (importOriginal) => {
  const importedModule = await importOriginal();
  const actual =
    typeof importedModule === "object" && importedModule !== null
      ? importedModule
      : {};
  return {
    ...actual,
    nod_aps_ut: vi.fn<typeof nod_aps_ut>().mockReturnValue({
      data: {
        aphelion: [280, 0, 0, 0, 0, 0],
        ascending: [10, 0, 0, 0, 0, 0],
        descending: [190, 0, 0, 0, 0, 0],
        perihelion: [100, 0, 0, 0, 0, 0],
      } as never,
      error: "",
      flag: 0,
    }),
  };
});

import { EphemerisConstantsService } from "../ephemeris-constants/ephemeris-constants.service";
import { EphemerisCoordinateService } from "../ephemeris-coordinate/ephemeris-coordinate.service";
import { EphemerisHorizonService } from "../ephemeris-horizon/ephemeris-horizon.service";
import { EphemerisPhenomenaService } from "../ephemeris-phenomena/ephemeris-phenomena.service";
import { EphemerisTimeService } from "../ephemeris-time/ephemeris-time.service";
import { MathService } from "../math/math.service";

import { EphemerisAggregationService } from "./ephemeris-aggregation.service";

import type { Body } from "../../ephemeris.types";
import type { createMock } from "@golevelup/ts-vitest";

describe(EphemerisAggregationService, () => {
  let service: EphemerisAggregationService;
  let constantsService: ReturnType<
    typeof createMock<EphemerisConstantsService>
  >;
  let coordinateService: ReturnType<
    typeof createMock<EphemerisCoordinateService>
  >;
  let horizonService: ReturnType<typeof createMock<EphemerisHorizonService>>;
  let timeService: ReturnType<typeof createMock<EphemerisTimeService>>;

  const testingModuleOptions = {
    mocks: [
      EphemerisConstantsService,
      EphemerisCoordinateService,
      EphemerisHorizonService,
      EphemerisPhenomenaService,
      EphemerisTimeService,
    ],
  };

  beforeAll(async () => {
    const { instance, module } = await buildTestingModule(
      EphemerisAggregationService,
      testingModuleOptions,
    );

    service = instance;
    constantsService = await module.resolve(EphemerisConstantsService);
    coordinateService = await module.resolve(EphemerisCoordinateService);
    horizonService = await module.resolve(EphemerisHorizonService);
    timeService = await module.resolve(EphemerisTimeService);

    vi.mocked(
      constantsService.getSwissEphemerisConstantForBody,
    ).mockReturnValue(0);
    vi.mocked(constantsService.isHorizonBody).mockImplementation(
      (body: string) => body === "sun" || body === "moon",
    );
    vi.mocked(constantsService.isCalculatedPoint).mockImplementation(
      (body: string) => body.includes("node") || body === "lunar perigee",
    );
    vi.mocked(coordinateService.computeBodyMinutes).mockReturnValue({
      "2024-03-21T00:00:00.000Z": { latitude: 0, longitude: 45 },
    });
    vi.mocked(coordinateService.getBodyCoordinatesWithDistance).mockReturnValue(
      {
        distance: 1.01,
        distanceSpeed: 0,
        latitude: -1.2,
        longitude: 120.5,
      },
    );
    vi.mocked(horizonService.computeAzimuthElevationForMinute).mockReturnValue({
      azimuth: 180,
      eclipticLatitude: 0,
      eclipticLongitude: 0,
      elevation: 44.8,
      semidiameter: 0.27,
      trueElevation: 45,
    });
    vi.mocked(timeService.dateToJulianDays).mockReturnValue({
      julianDayEphemerisTime: 2_460_395.5,
      julianDayUniversalTime: 2_460_395.499_306,
    });
    vi.mocked(timeService.generateMinutes).mockImplementation(
      (start: moment.Moment, end: moment.Moment) => {
        const values: moment.Moment[] = [];
        let current = start.clone();
        while (current.valueOf() <= end.valueOf()) {
          values.push(current.clone());
          current = current.clone().add(1, "minute");
        }
        return values;
      },
    );
  });

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      EphemerisAggregationService,
      testingModuleOptions,
    );

    expect(instance).toBeInstanceOf(EphemerisAggregationService);
  });

  describe("buildEphemerisFeatureSets", () => {
    it("creates body lookup sets", () => {
      const result = service.buildEphemerisFeatureSets({
        azimuthElevationBodies: ["sun"],
        distanceBodies: ["sun"],
        illuminationBodies: ["moon"],
      });

      expect(result.azimuthElevationSet.has("sun")).toBe(true);
      expect(result.distanceSet.has("sun")).toBe(true);
      expect(result.illuminationSet.has("moon")).toBe(true);
    });
  });

  describe("buildEphemerisEntries", () => {
    it("creates empty entry arrays", () => {
      const result = service.buildEphemerisEntries();

      expect(result.azimuthEntries).toHaveLength(0);
      expect(result.coordinateEntries).toHaveLength(0);
      expect(result.distanceEntries).toHaveLength(0);
      expect(result.illuminationEntries).toHaveLength(0);
    });
  });

  describe("accumulateBodyEphemeris", () => {
    it("accumulates node coordinates through node path", () => {
      const allEntries = service.buildEphemerisEntries();
      const featureSets = service.buildEphemerisFeatureSets({
        azimuthElevationBodies: [],
        distanceBodies: [],
        illuminationBodies: [],
      });

      service.accumulateBodyEphemeris({
        allEntries,
        body: "north lunar node",
        end: moment.utc("2024-03-21T00:01:00.000Z"),
        featureSets,
        observerLatitude: 40.7128,
        observerLongitude: -74.006,
        start: moment.utc("2024-03-21T00:00:00.000Z"),
      });

      expect(allEntries.coordinateEntries).toHaveLength(1);
      expect(coordinateService.computeBodyMinutes).toHaveBeenCalledWith({
        body: "north lunar node",
        end: moment.utc("2024-03-21T00:01:00.000Z"),
        start: moment.utc("2024-03-21T00:00:00.000Z"),
      });
    });

    it("accumulates non-CalculatedPoint coordinate and requested feature entries", () => {
      const allEntries = service.buildEphemerisEntries();
      const featureSets = service.buildEphemerisFeatureSets({
        azimuthElevationBodies: ["sun"],
        distanceBodies: ["sun"],
        illuminationBodies: ["sun"],
      });

      service.accumulateBodyEphemeris({
        allEntries,
        body: "sun",
        end: moment.utc("2024-03-21T00:01:00.000Z"),
        featureSets,
        observerLatitude: 40.7128,
        observerLongitude: -74.006,
        start: moment.utc("2024-03-21T00:00:00.000Z"),
      });

      expect(allEntries.coordinateEntries).toHaveLength(1);
      expect(allEntries.azimuthEntries).toHaveLength(1);
      expect(allEntries.distanceEntries).toHaveLength(1);
      expect(allEntries.illuminationEntries).toHaveLength(1);
    });

    it("skips optional ephemeris entries when no feature sets are requested", () => {
      const allEntries = service.buildEphemerisEntries();
      const featureSets = service.buildEphemerisFeatureSets({
        azimuthElevationBodies: [],
        distanceBodies: [],
        illuminationBodies: [],
      });

      service.accumulateBodyEphemeris({
        allEntries,
        body: "sun",
        end: moment.utc("2024-03-21T00:01:00.000Z"),
        featureSets,
        observerLatitude: 40.7128,
        observerLongitude: -74.006,
        start: moment.utc("2024-03-21T00:00:00.000Z"),
      });

      expect(allEntries.coordinateEntries).toHaveLength(1);
      expect(allEntries.azimuthEntries).toHaveLength(0);
      expect(allEntries.distanceEntries).toHaveLength(0);
      expect(allEntries.illuminationEntries).toHaveLength(0);
      expect(
        horizonService.computeAzimuthElevationForMinute,
      ).not.toHaveBeenCalled();
    });
  });

  describe("entriesToEphemerides", () => {
    it("converts entries arrays into by-body records", () => {
      const entries = service.buildEphemerisEntries();
      entries.coordinateEntries.push([
        "sun",
        { "2024-03-21T00:00:00.000Z": { latitude: -1.2, longitude: 120.5 } },
      ]);

      const result = service.entriesToEphemerides(entries);

      expect(result.coordinateEphemerisByBody.sun).toBeDefined();
    });
  });
  describe("orbital points of one planet", () => {
    const minutes = 3;

    async function accumulate(bodies: readonly Body[]): Promise<void> {
      const { instance } = await buildTestingModule(
        EphemerisAggregationService,
        {
          mocks: [EphemerisHorizonService, EphemerisPhenomenaService],
          providers: [
            EphemerisConstantsService,
            EphemerisCoordinateService,
            EphemerisTimeService,
            MathService,
          ],
        },
      );
      const allEntries = instance.buildEphemerisEntries();
      const featureSets = instance.buildEphemerisFeatureSets({
        azimuthElevationBodies: [],
        distanceBodies: [],
        illuminationBodies: [],
      });

      for (const body of bodies) {
        instance.accumulateBodyEphemeris({
          allEntries,
          body,
          end: moment.utc("2030-01-01T00:02:00.000Z"),
          featureSets,
          observerLatitude: 0,
          observerLongitude: 0,
          start: moment.utc("2030-01-01T00:00:00.000Z"),
        });
      }
      // Positions are computed when read, a minute at a time across the bodies.
      const [first] = allEntries.coordinateEntries;
      for (const minute of Object.keys(first?.[1] ?? {})) {
        for (const [, ephemeris] of allEntries.coordinateEntries) {
          expect(ephemeris[minute]).toBeDefined();
        }
      }
    }

    it("calls nod_aps_ut once a minute for the four points sharing an orbit", async () => {
      await accumulate([
        "mars north node",
        "mars south node",
        "mars perihelion",
        "mars aphelion",
      ]);

      expect(nodApsUt).toHaveBeenCalledTimes(minutes);
      expect(nodApsUt).toHaveBeenCalledWith(
        expect.any(Number),
        constants.SE_MARS,
        expect.any(Number),
        constants.SE_NODBIT_OSCU_BAR,
      );
    });

    it("gives the empty focus its own call, with its own method", async () => {
      await accumulate([
        "mars north node",
        "mars perihelion",
        "mars empty focus",
      ]);

      expect(nodApsUt).toHaveBeenCalledTimes(2 * minutes);
    });

    it("calls again for the next planet", async () => {
      await accumulate(["mars north node", "venus north node"]);

      expect(nodApsUt).toHaveBeenCalledTimes(2 * minutes);
    });
  });
});
