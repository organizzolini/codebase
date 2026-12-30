import moment from "moment-timezone";
import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { bodiesOf } from "../../../../../testing/support/attribute-paths";
import { EphemerisModule } from "../../../ephemeris/ephemeris.module";
import { MathService } from "../../../ephemeris/modules/math/math.service";
import { ProgressiveUtilitiesService } from "../../../progressive-utilities/progressive-utilities.service";

import { TwilightsBuilderService } from "./modules/twilights-builder/twilights-builder.service";
import { TwilightsDetectorService } from "./modules/twilights-detector/twilights-detector.service";
import { TWILIGHT_BOUNDARIES } from "./twilights.constants";
import { TwilightsService } from "./twilights.service";

import type { DetectedCalendarEvent } from "../../../calendar-events/calendar-events.types";
import type { AzimuthElevationEphemeris } from "../../../ephemeris/ephemeris.types";

describe(TwilightsService, () => {
  let service: TwilightsService;
  let builder: TwilightsBuilderService;

  const testingModuleOptions = {
    imports: [EphemerisModule],
    providers: [
      TwilightsBuilderService,
      TwilightsDetectorService,
      MathService,
      ProgressiveUtilitiesService,
    ],
  };

  beforeAll(async () => {
    const { instance, module } = await buildTestingModule(
      TwilightsService,
      testingModuleOptions,
    );
    service = instance;
    builder = await module.resolve(TwilightsBuilderService);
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
    /** Every boundary of one day, then the next day's first. */
    const day: readonly [name: string, iso: string][] = [
      ["Astronomical Dawn", "2024-03-21T04:00:00.000Z"],
      ["Nautical Dawn", "2024-03-21T05:00:00.000Z"],
      ["Civil Dawn", "2024-03-21T06:00:00.000Z"],
      ["Civil Dusk", "2024-03-21T19:00:00.000Z"],
      ["Nautical Dusk", "2024-03-21T20:00:00.000Z"],
      ["Astronomical Dusk", "2024-03-21T21:00:00.000Z"],
      ["Astronomical Dawn", "2024-03-22T04:00:00.000Z"],
    ];
    const boundaries = day.flatMap(([name, iso]) =>
      TWILIGHT_BOUNDARIES.filter((boundary) => boundary.name === name).map(
        (boundary) => ({ boundary, date: moment.utc(iso) }),
      ),
    );
    const buildDay = (): DetectedCalendarEvent[] =>
      boundaries.map(({ boundary, date }) =>
        builder.buildBoundaryEvent(boundary, date),
      );

    it("spans the day's twilights, daylight and night between its boundaries", () => {
      const spans = service.detectProgressive(buildDay().toReversed());

      expect(
        spans.map((span) => [
          span.summary,
          span.tags.at(-1),
          span.start.toISOString().slice(8, 13),
          span.end.toISOString().slice(8, 13),
        ]),
      ).toStrictEqual([
        [
          "🌠 Astronomical Twilight (Morning)",
          "Astronomical Twilight",
          "21T04",
          "21T05",
        ],
        [
          "🌅 Nautical Twilight (Morning)",
          "Nautical Twilight",
          "21T05",
          "21T06",
        ],
        ["☀️ Daylight", "Daylight", "21T06", "21T19"],
        [
          "🌉 Nautical Twilight (Evening)",
          "Nautical Twilight",
          "21T19",
          "21T20",
        ],
        [
          "🌌 Astronomical Twilight (Evening)",
          "Astronomical Twilight",
          "21T20",
          "21T21",
        ],
        ["🌃 Night", "Night", "21T21", "22T04"],
      ]);
    });

    it("ignores events that are no twilight", () => {
      const events = buildDay().map((event) => ({
        ...event,
        tags: event.tags.filter((tag) => tag !== "Twilight"),
      }));

      expect(service.detectProgressive(events)).toStrictEqual([]);
    });

    it("puts the Sun and the Earth on twilights, daylight and night", () => {
      const instants = buildDay();
      const events = [...instants, ...service.detectProgressive(instants)];

      expect(events.map((event) => bodiesOf(event))).toStrictEqual(
        events.map(() => ["Earth", "Sun"]),
      );
    });
  });
});
