import moment from "moment-timezone";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { EclipsesService } from "./eclipses.service";
import { EclipseCalculationService } from "./modules/eclipse-calculation/eclipse-calculation.service";
import { EclipseEventService } from "./modules/eclipse-event/eclipse-event.service";

import type { DetectedCalendarEvent } from "../../../../../calendar-events/calendar-events.types";

const createEvent = (
  description: string,
  tags: string[],
): DetectedCalendarEvent => {
  const timestamp = moment.utc("2024-04-08T18:00:00.000Z");
  return {
    description,
    end: timestamp,
    start: timestamp,
    summary: description,
    tags,
  };
};

describe(EclipsesService, () => {
  let service: EclipsesService;

  const eclipseCalculationService = {
    getAllEclipseCoordinates:
      vi.fn<EclipseCalculationService["getAllEclipseCoordinates"]>(),
    getGeocentricEvents:
      vi.fn<EclipseCalculationService["getGeocentricEvents"]>(),
    getTopocentricEventsForDetect:
      vi.fn<EclipseCalculationService["getTopocentricEventsForDetect"]>(),
  };

  const eclipseEventService = {
    buildLunarEclipseEvent:
      vi.fn<EclipseEventService["buildLunarEclipseEvent"]>(),
    buildSolarEclipseEvent:
      vi.fn<EclipseEventService["buildSolarEclipseEvent"]>(),
    detectProgressive: vi.fn<EclipseEventService["detectProgressive"]>(),
  };

  const testingModuleOptions = {
    providers: [
      {
        provide: EclipseCalculationService,
        useValue: eclipseCalculationService,
      },
      {
        provide: EclipseEventService,
        useValue: eclipseEventService,
      },
    ],
  };

  beforeAll(async () => {
    const { instance } = await buildTestingModule(
      EclipsesService,
      testingModuleOptions,
    );

    service = instance;
  });

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      EclipsesService,
      testingModuleOptions,
    );

    expect(instance).toBeInstanceOf(EclipsesService);
  });

  describe("buildLunarEclipseEvent", () => {
    it("delegates lunar event building", () => {
      const timestamp = moment.utc("2024-09-18T02:00:00.000Z");
      const expectedEvent = createEvent("Lunar Eclipse begins", ["Eclipse"]);
      eclipseEventService.buildLunarEclipseEvent.mockReturnValue(expectedEvent);

      const result = service.buildLunarEclipseEvent({
        date: timestamp,
        frame: "geocentric",
        phase: "beginning",
        type: "total",
      });

      expect(eclipseEventService.buildLunarEclipseEvent).toHaveBeenCalledWith({
        date: timestamp,
        frame: "geocentric",
        phase: "beginning",
        type: "total",
      });
      expect(result).toStrictEqual(expectedEvent);
    });
  });

  describe("buildSolarEclipseEvent", () => {
    it("delegates solar event building", () => {
      const timestamp = moment.utc("2024-04-08T18:00:00.000Z");
      const expectedEvent = createEvent("Solar Eclipse begins", ["Eclipse"]);
      eclipseEventService.buildSolarEclipseEvent.mockReturnValue(expectedEvent);

      const result = service.buildSolarEclipseEvent({
        date: timestamp,
        frame: "geocentric",
        phase: "beginning",
        type: "annular",
      });

      expect(eclipseEventService.buildSolarEclipseEvent).toHaveBeenCalledWith({
        date: timestamp,
        frame: "geocentric",
        phase: "beginning",
        type: "annular",
      });
      expect(result).toStrictEqual(expectedEvent);
    });
  });

  describe("detect", () => {
    it("combines geocentric and topocentric events when visibility ephemeris is provided", () => {
      const coordinates = {
        currentCoordinates: {
          distanceMoon: 0.0025,
          distanceSun: 0.99,
          latitudeMoon: 0,
          latitudeSun: 0,
          longitudeMoon: 100,
          longitudeSun: 100,
        },
        nextCoordinates: {
          distanceMoon: 0.0025,
          distanceSun: 0.99,
          latitudeMoon: 0,
          latitudeSun: 0,
          longitudeMoon: 101,
          longitudeSun: 100,
        },
        previousCoordinates: {
          distanceMoon: 0.0025,
          distanceSun: 0.99,
          latitudeMoon: 0,
          latitudeSun: 0,
          longitudeMoon: 99,
          longitudeSun: 100,
        },
      };
      const geocentricEvent = createEvent("Solar Eclipse begins", [
        "Astronomy",
        "Astrology",
        "Eclipse",
        "Solar",
        "Geocentric",
      ]);
      const topocentricEvent = createEvent("Solar Eclipse begins", [
        "Astronomy",
        "Astrology",
        "Eclipse",
        "Solar",
        "Topocentric Visibility",
      ]);

      eclipseCalculationService.getAllEclipseCoordinates.mockReturnValue(
        coordinates,
      );
      eclipseCalculationService.getGeocentricEvents.mockReturnValue({
        events: [geocentricEvent],
        lunarPhases: [],
        lunarType: null,
        solarPhases: ["beginning"],
        solarType: "total",
      });
      eclipseCalculationService.getTopocentricEventsForDetect.mockReturnValue([
        topocentricEvent,
      ]);

      const minute = moment.utc("2024-04-08T18:00:00.000Z");
      const result = service.detect({
        minute,
        moonAzimuthElevationEphemeris: {},
        moonCoordinateEphemeris: {},
        moonDistanceEphemeris: {},
        sunAzimuthElevationEphemeris: {},
        sunCoordinateEphemeris: {},
        sunDistanceEphemeris: {},
      });

      expect(result).toStrictEqual([geocentricEvent, topocentricEvent]);
      expect(
        eclipseCalculationService.getTopocentricEventsForDetect,
      ).toHaveBeenCalledWith(
        expect.objectContaining({
          geocentricPhases: {
            lunarPhases: [],
            lunarType: null,
          },
        }),
      );
    });

    it("returns only geocentric events when visibility ephemeris is omitted", () => {
      const geocentricEvent = createEvent("Lunar Eclipse maximum", [
        "Astronomy",
        "Astrology",
        "Eclipse",
        "Lunar",
        "Geocentric",
      ]);
      eclipseCalculationService.getAllEclipseCoordinates.mockReturnValue({
        currentCoordinates: {
          distanceMoon: 0.0025,
          distanceSun: 0.99,
          latitudeMoon: 0,
          latitudeSun: 0,
          longitudeMoon: 280,
          longitudeSun: 100,
        },
        nextCoordinates: {
          distanceMoon: 0.0025,
          distanceSun: 0.99,
          latitudeMoon: 0,
          latitudeSun: 0,
          longitudeMoon: 281,
          longitudeSun: 100,
        },
        previousCoordinates: {
          distanceMoon: 0.0025,
          distanceSun: 0.99,
          latitudeMoon: 0,
          latitudeSun: 0,
          longitudeMoon: 279,
          longitudeSun: 100,
        },
      });
      eclipseCalculationService.getGeocentricEvents.mockReturnValue({
        events: [geocentricEvent],
        lunarPhases: ["maximum"],
        lunarType: "penumbral",
        solarPhases: [],
        solarType: null,
      });
      eclipseCalculationService.getTopocentricEventsForDetect.mockReturnValue(
        [],
      );

      const minute = moment.utc("2024-09-18T02:30:00.000Z");
      const result = service.detect({
        minute,
        moonCoordinateEphemeris: {},
        moonDistanceEphemeris: {},
        sunCoordinateEphemeris: {},
        sunDistanceEphemeris: {},
      });

      expect(result).toStrictEqual([geocentricEvent]);
      expect(
        eclipseCalculationService.getTopocentricEventsForDetect,
      ).not.toHaveBeenCalled();
    });
  });

  describe("detectProgressive", () => {
    it("delegates progressive eclipse event synthesis", () => {
      const sourceEvent = createEvent("Solar Eclipse begins", [
        "Astronomy",
        "Astrology",
        "Eclipse",
      ]);
      const progressiveEvent = createEvent("Solar Eclipse (Geocentric)", [
        "Astronomy",
        "Astrology",
        "Eclipse",
      ]);
      eclipseEventService.detectProgressive.mockReturnValue([progressiveEvent]);

      const result = service.detectProgressive([sourceEvent]);

      expect(eclipseEventService.detectProgressive).toHaveBeenCalledWith([
        sourceEvent,
      ]);
      expect(result).toStrictEqual([progressiveEvent]);
    });
  });
});
