import moment from "moment-timezone";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { EphemerisConstantsService } from "../ephemeris-constants/ephemeris-constants.service";
import { EphemerisCoordinateService } from "../ephemeris-coordinate/ephemeris-coordinate.service";
import { EphemerisHorizonService } from "../ephemeris-horizon/ephemeris-horizon.service";
import { EphemerisPhenomenaService } from "../ephemeris-phenomena/ephemeris-phenomena.service";
import { EphemerisTimeService } from "../ephemeris-time/ephemeris-time.service";

import { EphemerisAggregationService } from "./ephemeris-aggregation.service";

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
    vi.mocked(constantsService.isNode).mockImplementation(
      (body: string) => body.includes("node") || body === "lunar perigee",
    );
    vi.mocked(coordinateService.computeNodeBodyMinutes).mockReturnValue({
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
      expect(coordinateService.computeNodeBodyMinutes).toHaveBeenCalledWith({
        body: "north lunar node",
        end: moment.utc("2024-03-21T00:01:00.000Z"),
        start: moment.utc("2024-03-21T00:00:00.000Z"),
      });
    });

    it("accumulates non-node coordinate and requested feature entries", () => {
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
});
