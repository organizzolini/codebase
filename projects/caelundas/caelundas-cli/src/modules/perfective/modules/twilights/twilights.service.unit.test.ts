import _ from "lodash";
import moment from "moment-timezone";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { LoggerService } from "@codebase/observability";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { bodiesOf } from "../../../../../testing/support/attribute-paths";
import { EphemerisModule } from "../../../ephemeris/ephemeris.module";
import { MathService } from "../../../ephemeris/modules/math/math.service";
import { ProgressiveUtilitiesService } from "../../../progressive-utilities/progressive-utilities.service";

import { TwilightsBuilderService } from "./modules/twilights-builder/twilights-builder.service";
import { TwilightsComposerService } from "./modules/twilights-composer/twilights-composer.service";
import { TwilightsDetectorService } from "./modules/twilights-detector/twilights-detector.service";
import { TwilightsService } from "./twilights.service";

import type { DetectedCalendarEvent } from "../../../calendar-events/calendar-events.types";
import type { AzimuthElevationEphemeris } from "../../../ephemeris/ephemeris.types";
import type { Moment } from "moment-timezone";

describe(TwilightsService, () => {
  let service: TwilightsService;

  const testingModuleOptions = {
    imports: [EphemerisModule],
    providers: [
      TwilightsBuilderService,
      TwilightsComposerService,
      TwilightsDetectorService,
      MathService,
      ProgressiveUtilitiesService,
    ],
  };

  beforeAll(async () => {
    const { instance } = await buildTestingModule(
      TwilightsService,
      testingModuleOptions,
    );
    service = instance;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      TwilightsService,
      testingModuleOptions,
    );

    expect(instance).toBeInstanceOf(TwilightsService);
  });

  describe("detect", () => {
    it("detects civil dawn transition", () => {
      const currentMinute = moment.utc("2024-03-21T06:00:00.000Z");
      const previousMinute = currentMinute.clone().subtract(1, "minute");
      const sunAzimuthElevationEphemeris: AzimuthElevationEphemeris = {
        [currentMinute.toISOString()]: {
          azimuth: 86,
          eclipticLatitude: 0,
          eclipticLongitude: 0,
          elevation: -5.9,
          semidiameter: 0.27,
          trueElevation: -5.9,
        },
        [previousMinute.toISOString()]: {
          azimuth: 85,
          eclipticLatitude: 0,
          eclipticLongitude: 0,
          elevation: -6.1,
          semidiameter: 0.27,
          trueElevation: -6.1,
        },
      };

      const events = service.detect({
        minute: currentMinute,
        sunAzimuthElevationEphemeris,
      });

      expect(events).toHaveLength(1);
      expect(events[0]?.description).toBe("Civil Dawn");
    });

    it("returns no transition when no threshold crossing occurs", () => {
      const currentMinute = moment.utc("2024-03-21T12:00:00.000Z");
      const previousMinute = currentMinute.clone().subtract(1, "minute");
      const sunAzimuthElevationEphemeris: AzimuthElevationEphemeris = {
        [currentMinute.toISOString()]: {
          azimuth: 161,
          eclipticLatitude: 0,
          eclipticLongitude: 0,
          elevation: 45,
          semidiameter: 0.27,
          trueElevation: 45,
        },
        [previousMinute.toISOString()]: {
          azimuth: 160,
          eclipticLatitude: 0,
          eclipticLongitude: 0,
          elevation: 44,
          semidiameter: 0.27,
          trueElevation: 44,
        },
      };

      const events = service.detect({
        minute: currentMinute,
        sunAzimuthElevationEphemeris,
      });

      expect(events).toHaveLength(0);
    });
  });

  describe("detectProgressive", () => {
    it("builds Daylight and Night progressive spans", () => {
      const astronomicalDawn: DetectedCalendarEvent = {
        description: "Astronomical Dawn",
        end: moment.utc("2024-03-22T05:00:00.000Z"),
        start: moment.utc("2024-03-22T05:00:00.000Z"),
        summary: "🌠 Astronomical Dawn",
        tags: [
          "Astronomy",
          "Astrology",
          "Twilight",
          "Sun",
          "Astronomical Dawn",
        ],
      };
      const civilDawn: DetectedCalendarEvent = {
        description: "Civil Dawn",
        end: moment.utc("2024-03-21T06:00:00.000Z"),
        start: moment.utc("2024-03-21T06:00:00.000Z"),
        summary: "🌄 Civil Dawn",
        tags: ["Astronomy", "Astrology", "Twilight", "Sun", "Civil Dawn"],
      };
      const civilDusk: DetectedCalendarEvent = {
        description: "Civil Dusk",
        end: moment.utc("2024-03-21T19:00:00.000Z"),
        start: moment.utc("2024-03-21T19:00:00.000Z"),
        summary: "🌇 Civil Dusk",
        tags: ["Astronomy", "Astrology", "Twilight", "Sun", "Civil Dusk"],
      };
      const astronomicalDusk: DetectedCalendarEvent = {
        description: "Astronomical Dusk",
        end: moment.utc("2024-03-21T20:00:00.000Z"),
        start: moment.utc("2024-03-21T20:00:00.000Z"),
        summary: "🌌 Astronomical Dusk",
        tags: [
          "Astronomy",
          "Astrology",
          "Twilight",
          "Sun",
          "Astronomical Dusk",
        ],
      };

      const events = service.detectProgressive([
        civilDawn,
        civilDusk,
        astronomicalDusk,
        astronomicalDawn,
      ]);

      expect(events.some((event) => event.description === "Daylight")).toBe(
        true,
      );
      expect(events.some((event) => event.description === "Night")).toBe(true);
    });
  });

  describe("static constants", () => {
    it("exposes twilight thresholds and constants", () => {
      expect(TwilightsService.twilights).toStrictEqual([
        "civil",
        "nautical",
        "astronomical",
      ]);
      expect(TwilightsService.degreesByTwilight.civil).toBe(6);
      expect(TwilightsService.degreesByTwilight.nautical).toBe(12);
      expect(TwilightsService.degreesByTwilight.astronomical).toBe(18);
      expect(TwilightsService.sunRadiusDegrees).toBeCloseTo(16 / 60, 5);
    });
  });

  describe("detect delegation", () => {
    const buildEvent = (description: string): DetectedCalendarEvent => {
      const timestamp = moment.utc("2024-03-21T00:00:00.000Z");
      return {
        description,
        end: timestamp,
        start: timestamp,
        summary: description,
        tags: ["Twilight"],
      };
    };

    it("delegates builder methods to the wrapped service", () => {
      const mockBuilderService = {
        buildAstronomicalDawnEvent: vi
          .fn<(date: Moment) => DetectedCalendarEvent>()
          .mockReturnValue(buildEvent("AD")),
        buildAstronomicalDuskEvent: vi
          .fn<(date: Moment) => DetectedCalendarEvent>()
          .mockReturnValue(buildEvent("ADK")),
        buildCivilDawnEvent: vi
          .fn<(date: Moment) => DetectedCalendarEvent>()
          .mockReturnValue(buildEvent("CD")),
        buildCivilDuskEvent: vi
          .fn<(date: Moment) => DetectedCalendarEvent>()
          .mockReturnValue(buildEvent("CDK")),
        buildNauticalDawnEvent: vi
          .fn<(date: Moment) => DetectedCalendarEvent>()
          .mockReturnValue(buildEvent("ND")),
        buildNauticalDuskEvent: vi
          .fn<(date: Moment) => DetectedCalendarEvent>()
          .mockReturnValue(buildEvent("NDK")),
      };
      const mockComposerService = {
        buildDawnProgressiveEvents: vi
          .fn<
            (
              astronomicalDawnEvents: DetectedCalendarEvent[],
              nauticalDawnEvents: DetectedCalendarEvent[],
              civilDawnEvents: DetectedCalendarEvent[],
            ) => DetectedCalendarEvent[]
          >()
          .mockReturnValue([buildEvent("dawn")]),
        buildDuskProgressiveEvents: vi
          .fn<
            (args: {
              astronomicalDuskEvents: DetectedCalendarEvent[];
              civilDawnEvents: DetectedCalendarEvent[];
              civilDuskEvents: DetectedCalendarEvent[];
              nauticalDuskEvents: DetectedCalendarEvent[];
            }) => DetectedCalendarEvent[]
          >()
          .mockReturnValue([buildEvent("dusk")]),
        pairAndBuild: vi
          .fn<
            (args: {
              beginnings: DetectedCalendarEvent[];
              builder: (
                beginning: DetectedCalendarEvent,
                ending: DetectedCalendarEvent,
              ) => DetectedCalendarEvent;
              endings: DetectedCalendarEvent[];
              label: string;
            }) => DetectedCalendarEvent[]
          >()
          .mockReturnValue([buildEvent("pair")]),
      };
      const mockDetectorService = {
        buildTwilightTransitionEvents: vi
          .fn<
            (
              elevations: {
                currentElevation: number;
                previousElevation: number;
              },
              date: Moment,
            ) => DetectedCalendarEvent[]
          >()
          .mockReturnValue([buildEvent("transition")]),
        getSunElevations: vi
          .fn<
            (
              sunAzimuthElevationEphemeris: AzimuthElevationEphemeris,
              minute: Moment,
            ) => { currentElevation: number; previousElevation: number }
          >()
          .mockReturnValue({ currentElevation: 0, previousElevation: 0 }),
      };
      const delegatedService = new TwilightsService(
        mockBuilderService as never,
        mockComposerService as never,
        mockDetectorService as never,
        new LoggerService(),
      );
      const timestamp = moment.utc("2024-03-21T06:00:00.000Z");

      expect(
        delegatedService.buildAstronomicalDawnEvent(timestamp),
      ).toStrictEqual(buildEvent("AD"));
      expect(
        delegatedService.buildAstronomicalDuskEvent(timestamp),
      ).toStrictEqual(buildEvent("ADK"));
      expect(delegatedService.buildCivilDawnEvent(timestamp)).toStrictEqual(
        buildEvent("CD"),
      );
      expect(delegatedService.buildCivilDuskEvent(timestamp)).toStrictEqual(
        buildEvent("CDK"),
      );
      expect(delegatedService.buildNauticalDawnEvent(timestamp)).toStrictEqual(
        buildEvent("ND"),
      );
      expect(delegatedService.buildNauticalDuskEvent(timestamp)).toStrictEqual(
        buildEvent("NDK"),
      );
      expect(
        mockBuilderService.buildAstronomicalDawnEvent,
      ).toHaveBeenCalledWith(timestamp);
      expect(mockBuilderService.buildNauticalDuskEvent).toHaveBeenCalledWith(
        timestamp,
      );
    });

    it("delegates detection and progressive pairing", () => {
      const mockBuilderService = {
        buildAstronomicalDawnEvent:
          vi.fn<(date: Moment) => DetectedCalendarEvent>(),
        buildAstronomicalDuskEvent:
          vi.fn<(date: Moment) => DetectedCalendarEvent>(),
        buildCivilDawnEvent: vi.fn<(date: Moment) => DetectedCalendarEvent>(),
        buildCivilDuskEvent: vi.fn<(date: Moment) => DetectedCalendarEvent>(),
        buildNauticalDawnEvent:
          vi.fn<(date: Moment) => DetectedCalendarEvent>(),
        buildNauticalDuskEvent:
          vi.fn<(date: Moment) => DetectedCalendarEvent>(),
      };
      const mockTransitionEvents = [buildEvent("transition")];
      const mockComposerService = {
        buildDawnProgressiveEvents: vi
          .fn<
            (
              astronomicalDawnEvents: DetectedCalendarEvent[],
              nauticalDawnEvents: DetectedCalendarEvent[],
              civilDawnEvents: DetectedCalendarEvent[],
            ) => DetectedCalendarEvent[]
          >()
          .mockReturnValue([buildEvent("dawn")]),
        buildDuskProgressiveEvents: vi
          .fn<
            (args: {
              astronomicalDuskEvents: DetectedCalendarEvent[];
              civilDawnEvents: DetectedCalendarEvent[];
              civilDuskEvents: DetectedCalendarEvent[];
              nauticalDuskEvents: DetectedCalendarEvent[];
            }) => DetectedCalendarEvent[]
          >()
          .mockReturnValue([buildEvent("dusk")]),
        pairAndBuild: vi
          .fn<
            (args: {
              beginnings: DetectedCalendarEvent[];
              builder: (
                beginning: DetectedCalendarEvent,
                ending: DetectedCalendarEvent,
              ) => DetectedCalendarEvent;
              endings: DetectedCalendarEvent[];
              label: string;
            }) => DetectedCalendarEvent[]
          >()
          .mockReturnValue([buildEvent("pair")]),
      };
      const mockDetectorService = {
        buildTwilightTransitionEvents: vi
          .fn<
            (
              elevations: {
                currentElevation: number;
                previousElevation: number;
              },
              date: Moment,
            ) => DetectedCalendarEvent[]
          >()
          .mockReturnValue(mockTransitionEvents),
        getSunElevations: vi
          .fn<
            (
              sunAzimuthElevationEphemeris: AzimuthElevationEphemeris,
              minute: Moment,
            ) => { currentElevation: number; previousElevation: number }
          >()
          .mockReturnValue({ currentElevation: 0, previousElevation: 0 }),
      };
      const delegatedService = new TwilightsService(
        mockBuilderService as never,
        mockComposerService as never,
        mockDetectorService as never,
        new LoggerService(),
      );
      const minute = moment.utc("2024-03-21T06:00:00.000Z");
      const sunAzimuthElevationEphemeris: AzimuthElevationEphemeris = {
        [minute.toISOString()]: {
          azimuth: 180,
          eclipticLatitude: 0,
          eclipticLongitude: 0,
          elevation: -6,
          semidiameter: 0.27,
          trueElevation: -6,
        },
      };

      expect(
        delegatedService.detect({ minute, sunAzimuthElevationEphemeris }),
      ).toStrictEqual(mockTransitionEvents);
      expect(mockDetectorService.getSunElevations).toHaveBeenCalledWith(
        sunAzimuthElevationEphemeris,
        minute,
      );
      expect(
        delegatedService.detectProgressive([
          {
            description: "Astronomical Dawn",
            end: minute,
            start: minute,
            summary: "Astronomical Dawn",
            tags: ["Twilight", "Astronomical Dawn"],
          },
          {
            description: "Astronomical Dusk",
            end: minute,
            start: minute,
            summary: "Astronomical Dusk",
            tags: ["Twilight", "Astronomical Dusk"],
          },
        ]),
      ).toStrictEqual([
        buildEvent("dawn"),
        buildEvent("dusk"),
        buildEvent("pair"),
      ]);
    });
  });

  describe("bodies", () => {
    it("puts the Sun, and only the Sun, on twilights, daylight and night", () => {
      const at = (day: number, hour: number): Moment =>
        moment.utc({ date: day, hour, month: 2, year: 2024 });
      const instants = [
        service.buildAstronomicalDawnEvent(at(21, 4)),
        service.buildNauticalDawnEvent(at(21, 5)),
        service.buildCivilDawnEvent(at(21, 6)),
        service.buildCivilDuskEvent(at(21, 19)),
        service.buildNauticalDuskEvent(at(21, 20)),
        service.buildAstronomicalDuskEvent(at(21, 21)),
        service.buildAstronomicalDawnEvent(at(22, 4)),
      ];
      const spans = service.detectProgressive(instants);

      expect(
        _.uniq(spans.map((span) => span.description)).toSorted(),
      ).toStrictEqual([
        "Astronomical Twilight (Evening)",
        "Astronomical Twilight (Morning)",
        "Daylight",
        "Nautical Twilight (Evening)",
        "Nautical Twilight (Morning)",
        "Night",
      ]);

      const events = [...instants, ...spans];

      expect(events.map((event) => bodiesOf(event))).toStrictEqual(
        events.map(() => ["Sun"]),
      );
    });
  });
});
