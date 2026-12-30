import moment, { type Moment } from "moment-timezone";
import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { bodiesOf } from "../../../../../../../testing/support/attribute-paths";
import { EphemerisModule } from "../../../../../ephemeris/ephemeris.module";
import { ProgressiveUtilitiesService } from "../../../../../progressive-utilities/progressive-utilities.service";
import { MARGIN_MINUTES } from "../../../../perfective.constants";

import { AnnualSolarCycleEventsService } from "./annual-solar-cycle-events.service";
import {
  SOLAR_ADVANCING_DESCRIPTION,
  SOLAR_RETREATING_DESCRIPTION,
} from "./annual-solar-cycle.constants";
import { AnnualSolarCycleService } from "./annual-solar-cycle.service";

import type { DetectedCalendarEvent } from "../../../../../calendar-events/calendar-events.types";
import type {
  CoordinateEphemeris,
  DistanceEphemeris,
} from "../../../../../ephemeris/ephemeris.types";

describe(AnnualSolarCycleService, () => {
  let service: AnnualSolarCycleService;

  const testingModuleOptions = {
    imports: [EphemerisModule],
    providers: [AnnualSolarCycleEventsService, ProgressiveUtilitiesService],
  };

  beforeAll(async () => {
    const { instance } = await buildTestingModule(
      AnnualSolarCycleService,
      testingModuleOptions,
    );
    service = instance;
  });

  function createCoordinateEphemeris(
    currentMinute: Moment,
    longitudes: number[],
  ): CoordinateEphemeris {
    const ephemeris: CoordinateEphemeris = {};
    const totalMinutes = MARGIN_MINUTES * 2 + 1;

    for (let index = 0; index < totalMinutes; index++) {
      const minute = currentMinute
        .clone()
        .subtract(MARGIN_MINUTES - index, "minutes");
      const longitude = longitudes[index] ?? longitudes.at(-1) ?? 0;
      ephemeris[minute.toISOString()] = {
        latitude: 0,
        longitude,
      };
    }

    return ephemeris;
  }

  /**
   * Builds a distance ephemeris centered on `currentMinute`, one sample per
   * minute across the margin. Speeds default to zero when not given.
   */
  function createDistanceEphemeris(
    currentMinute: Moment,
    distances: number[],
    speeds: number[] = [],
  ): DistanceEphemeris {
    const ephemeris: DistanceEphemeris = {};
    const totalMinutes = MARGIN_MINUTES * 2 + 1;

    for (let index = 0; index < totalMinutes; index++) {
      const minute = currentMinute
        .clone()
        .subtract(MARGIN_MINUTES - index, "minutes");
      ephemeris[minute.toISOString()] = {
        distance: distances[index] ?? distances.at(-1) ?? 1,
        distanceSpeed: speeds[index] ?? speeds.at(-1) ?? 0,
      };
    }

    return ephemeris;
  }

  /** Runs the apsis detector at every minute of a window and returns what it found. */
  function detectAcrossWindow(
    centerMinute: Moment,
    ephemeris: DistanceEphemeris,
  ): DetectedCalendarEvent[] {
    const events: DetectedCalendarEvent[] = [];
    for (let offset = -MARGIN_MINUTES + 1; offset <= MARGIN_MINUTES; offset++) {
      events.push(
        ...service.getSolarApsisEvents({
          minute: centerMinute.clone().add(offset, "minutes"),
          sunDistanceEphemeris: ephemeris,
        }),
      );
    }
    return events;
  }

  /** Speeds that cross zero between the samples at `crossing - 1` and `crossing`. */
  function speedsCrossing(
    crossing: number,
    before: number,
    after: number,
  ): number[] {
    return Array.from({ length: MARGIN_MINUTES * 2 + 1 }, (_, index) =>
      index < crossing ? before : after,
    );
  }

  describe("getAnnualSolarCycleEvents/getSolarApsisEvents", () => {
    it("returns empty array when no annual solar cycle events occur", () => {
      const currentMinute = moment.utc("2024-03-15T12:00:00.000Z");

      // No event: sun at some random longitude
      const longitudes = Array.from<number>({
        length: MARGIN_MINUTES * 2 + 1,
      }).fill(10);

      const sunCoordinateEphemeris = createCoordinateEphemeris(
        currentMinute,
        longitudes,
      );

      const events = service.getAnnualSolarCycleEvents({
        minute: currentMinute,
        sunCoordinateEphemeris,
      });

      expect(events).toHaveLength(0);
    });
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      AnnualSolarCycleService,
      testingModuleOptions,
    );

    expect(instance).toBeInstanceOf(AnnualSolarCycleService);
  });

  describe("getSolarApsisEvents", () => {
    it("detects perihelion when radial speed turns from negative to non-negative", () => {
      const currentMinute = moment.utc("2026-01-03T17:18:00.000Z");
      // Speed -3 at 17:17, +1 at 17:18: the nearer sample is 17:18.
      const sunDistanceEphemeris = createDistanceEphemeris(
        currentMinute,
        [1],
        speedsCrossing(MARGIN_MINUTES, -3, 1),
      );

      const events = service.getSolarApsisEvents({
        minute: currentMinute,
        sunDistanceEphemeris,
      });

      expect(events).toStrictEqual([
        expect.objectContaining({ summary: "☀️🔥 Solar Perihelion" }),
      ]);
      expect(events[0]?.start.toISOString()).toBe("2026-01-03T17:18:00.000Z");
    });

    it("stamps perihelion on the earlier minute when its speed is nearer zero", () => {
      const currentMinute = moment.utc("2026-01-03T17:18:00.000Z");
      const sunDistanceEphemeris = createDistanceEphemeris(
        currentMinute,
        [1],
        speedsCrossing(MARGIN_MINUTES, -1, 3),
      );

      const events = service.getSolarApsisEvents({
        minute: currentMinute,
        sunDistanceEphemeris,
      });

      expect(events).toHaveLength(1);
      expect(events[0]?.start.toISOString()).toBe("2026-01-03T17:17:00.000Z");
    });

    it("detects aphelion when radial speed turns from positive to non-positive", () => {
      const currentMinute = moment.utc("2026-07-06T17:31:00.000Z");
      // Speed +1 at 17:30, -3 at 17:31: the nearer sample is 17:30.
      const sunDistanceEphemeris = createDistanceEphemeris(
        currentMinute,
        [1],
        speedsCrossing(MARGIN_MINUTES, 1, -3),
      );

      const events = service.getSolarApsisEvents({
        minute: currentMinute,
        sunDistanceEphemeris,
      });

      expect(events).toStrictEqual([
        expect.objectContaining({ summary: "☀️❄️ Solar Aphelion" }),
      ]);
      expect(events[0]?.start.toISOString()).toBe("2026-07-06T17:30:00.000Z");
    });

    it("reports one perihelion at the true minute through persisting and repeated distance steps", () => {
      const centerMinute = moment.utc("2026-01-03T17:18:00.000Z");
      const length = MARGIN_MINUTES * 2 + 1;
      // True apsis between samples 29 and 30: speed rises smoothly through zero.
      const speeds = Array.from(
        { length },
        (_, index) => (index - 29.4) * 1e-9,
      );
      // Distance does not influence detection; only the speed series does.
      // Distance follows its smooth parabola, then a downward step that
      // persists and an upward step eight samples later (light-time shape).
      const stepSize = 3e-9;
      const distances = Array.from({ length }, (_, index) => {
        const smooth = 1 + (index - 29.4) * (index - 29.4) * 1e-12;
        const downStep = index >= 12 ? -stepSize : 0;
        const upStep = index >= 20 ? stepSize : 0;
        return smooth + downStep + upStep;
      });
      const sunDistanceEphemeris = createDistanceEphemeris(
        centerMinute,
        distances,
        speeds,
      );

      const events = detectAcrossWindow(centerMinute, sunDistanceEphemeris);

      expect(events).toHaveLength(1);
      expect(events[0]).toStrictEqual(
        expect.objectContaining({ summary: "☀️🔥 Solar Perihelion" }),
      );
      // Sample 29 is |-0.4|, sample 30 is |0.6|: nearest minute is sample 29.
      expect(events[0]?.start.toISOString()).toBe("2026-01-03T17:17:00.000Z");
    });

    it("reports a perihelion once when speed sits on zero for several minutes", () => {
      const centerMinute = moment.utc("2026-01-03T17:18:00.000Z");
      const speeds = Array.from(
        { length: MARGIN_MINUTES * 2 + 1 },
        (_, index) => {
          if (index < MARGIN_MINUTES) return -1;
          if (index < MARGIN_MINUTES + 3) return 0;
          return 1;
        },
      );
      const sunDistanceEphemeris = createDistanceEphemeris(
        centerMinute,
        [1],
        speeds,
      );

      const events = detectAcrossWindow(centerMinute, sunDistanceEphemeris);

      expect(events).toHaveLength(1);
      expect(events[0]).toStrictEqual(
        expect.objectContaining({ summary: "☀️🔥 Solar Perihelion" }),
      );
    });

    it("reports an aphelion once when speed sits on zero for several minutes", () => {
      const centerMinute = moment.utc("2026-07-06T17:30:00.000Z");
      const speeds = Array.from(
        { length: MARGIN_MINUTES * 2 + 1 },
        (_, index) => {
          if (index < MARGIN_MINUTES) return 1;
          if (index < MARGIN_MINUTES + 3) return 0;
          return -1;
        },
      );
      const sunDistanceEphemeris = createDistanceEphemeris(
        centerMinute,
        [1],
        speeds,
      );

      const events = detectAcrossWindow(centerMinute, sunDistanceEphemeris);

      expect(events).toHaveLength(1);
      expect(events[0]).toStrictEqual(
        expect.objectContaining({ summary: "☀️❄️ Solar Aphelion" }),
      );
    });

    it("ignores distance wiggles while the radial speed keeps its sign", () => {
      const currentMinute = moment.utc("2026-04-15T12:00:00.000Z");
      const distances = Array.from(
        { length: MARGIN_MINUTES * 2 + 1 },
        (_, index) => (index % 2 === 0 ? 1 : 1.000_001),
      );
      const sunDistanceEphemeris = createDistanceEphemeris(
        currentMinute,
        distances,
        [1e-6],
      );

      const events = detectAcrossWindow(currentMinute, sunDistanceEphemeris);

      expect(events).toHaveLength(0);
    });
  });

  describe("detectProgressive", () => {
    const point = (name: string, iso: string): DetectedCalendarEvent => ({
      description: name,
      end: moment.utc(iso),
      start: moment.utc(iso),
      summary: `* ${name}`,
      tags: [
        "Astronomy",
        "Astrology",
        "Annual Solar Cycle",
        "Solar",
        "Sun",
        name,
      ],
    });
    const summaries = (events: DetectedCalendarEvent[]): string[] =>
      service
        .detectProgressive(events)
        .filter((event) => event.end.isAfter(event.start))
        .map((event) => event.summary);

    it("builds the eight Wheel spans between neighboring named points", () => {
      const spans = service.detectProgressive(
        [
          "Vernal Equinox",
          "Beltane",
          "Summer Solstice",
          "Lammas",
          "Autumnal Equinox",
          "Samhain",
          "Winter Solstice",
          "Imbolc",
          "Vernal Equinox",
        ].map((name, index) =>
          point(
            name,
            moment
              .utc("2026-03-20")
              .add(index * 45, "days")
              .format(),
          ),
        ),
      );
      const wheel = spans.filter((event) => / to /u.test(event.summary));

      expect(wheel.map((event) => event.summary)).toStrictEqual([
        "* Ostara to Beltane",
        "* Beltane to Litha",
        "* Litha to Lammas",
        "* Lammas to Mabon",
        "* Mabon to Samhain",
        "* Samhain to Yule",
        "* Yule to Imbolc",
        "* Imbolc to Ostara",
      ]);
      expect(wheel[1]?.tags).toStrictEqual([
        "Astronomy",
        "Astrology",
        "Annual Solar Cycle",
        "Solar",
        "Sun",
        "Beltane to Litha",
        "Spring",
      ]);
    });

    it.each([
      ["Winter Solstice", "Summer Solstice", "🌅", "Brightening"],
      ["Summer Solstice", "Winter Solstice", "🌇", "Darkening"],
      ["Vernal Equinox", "Autumnal Equinox", "🔆", "Brighter"],
      ["Autumnal Equinox", "Vernal Equinox", "🔅", "Darker"],
    ])("builds the half from %s to %s", (from, to, symbol, word) => {
      const spans = service.detectProgressive([
        point(from, "2026-01-01T00:00:00Z"),
        point(to, "2026-07-01T00:00:00Z"),
      ]);

      expect(spans).toStrictEqual([
        expect.objectContaining({
          summary: `${symbol} ${word} Half of the Year`,
          tags: [
            "Astronomy",
            "Astrology",
            "Annual Solar Cycle",
            "Solar",
            "Sun",
            word,
          ],
        }),
      ]);
    });

    it("pairs points clipped to one minute by name, in either order", () => {
      const clipped = "1900-01-01T00:00:00Z";
      const events = [
        point("Winter Solstice", clipped),
        point("Autumnal Equinox", clipped),
        point("Thirteenth Hexadecan", "1900-01-13T00:00:00Z"),
        point("Vernal Equinox", "1900-03-21T00:00:00Z"),
      ];
      const expected = [
        "* Winter",
        "* Post-Winter Solstice",
        "🔅 Darker Half of the Year",
      ].map((summary) => summary.replace("* Winter", "☃️ Winter"));

      for (const order of [events, events.toReversed()]) {
        expect(summaries(order).toSorted()).toStrictEqual(expected.toSorted());
      }
    });

    it("creates advancing progressive event from aphelion to perihelion", () => {
      const aphelionEvent: DetectedCalendarEvent = {
        description: "Solar Aphelion",
        end: moment.utc("2024-07-05T12:00:00.000Z"),
        start: moment.utc("2024-07-05T12:00:00.000Z"),
        summary: "☀️❄️ Solar Aphelion",
        tags: [
          "Astronomy",
          "Astrology",
          "Annual Solar Cycle",
          "Solar",
          "Sun",
          "Aphelion",
        ],
      };
      const perihelionEvent: DetectedCalendarEvent = {
        description: "Solar Perihelion",
        end: moment.utc("2025-01-03T12:00:00.000Z"),
        start: moment.utc("2025-01-03T12:00:00.000Z"),
        summary: "☀️🔥 Solar Perihelion",
        tags: [
          "Astronomy",
          "Astrology",
          "Annual Solar Cycle",
          "Solar",
          "Sun",
          "Perihelion",
        ],
      };

      const progressiveEvents: DetectedCalendarEvent[] =
        service.detectProgressive([aphelionEvent, perihelionEvent]);

      expect(progressiveEvents.length).toBeGreaterThanOrEqual(1);

      const advancingDuration = progressiveEvents.find((e) =>
        e.description.includes("Advancing"),
      );

      expect(advancingDuration).toStrictEqual(
        expect.objectContaining({
          description: "Solar Advancing (Aphelion to Perihelion)",
          end: perihelionEvent.start,
          start: aphelionEvent.start,
          summary: "☀️🔥 Solar Advancing",
          tags: [
            "Astronomy",
            "Astrology",
            "Annual Solar Cycle",
            "Solar",
            "Sun",
            "Advancing",
          ],
        }),
      );
    });

    it("creates retreating progressive event from perihelion to aphelion", () => {
      const perihelionEvent: DetectedCalendarEvent = {
        description: "Solar Perihelion",
        end: moment.utc("2024-01-03T12:00:00.000Z"),
        start: moment.utc("2024-01-03T12:00:00.000Z"),
        summary: "☀️🔥 Solar Perihelion",
        tags: [
          "Astronomy",
          "Astrology",
          "Annual Solar Cycle",
          "Solar",
          "Sun",
          "Perihelion",
        ],
      };
      const aphelionEvent: DetectedCalendarEvent = {
        description: "Solar Aphelion",
        end: moment.utc("2024-07-05T12:00:00.000Z"),
        start: moment.utc("2024-07-05T12:00:00.000Z"),
        summary: "☀️❄️ Solar Aphelion",
        tags: [
          "Astronomy",
          "Astrology",
          "Annual Solar Cycle",
          "Solar",
          "Sun",
          "Aphelion",
        ],
      };

      const progressiveEvents: DetectedCalendarEvent[] =
        service.detectProgressive([perihelionEvent, aphelionEvent]);

      expect(progressiveEvents.length).toBeGreaterThanOrEqual(1);

      const retreatingDuration = progressiveEvents.find((e) =>
        e.description.includes("Retreating"),
      );

      expect(retreatingDuration).toStrictEqual(
        expect.objectContaining({
          description: "Solar Retreating (Perihelion to Aphelion)",
          end: aphelionEvent.start,
          start: perihelionEvent.start,
          summary: "☀️❄️ Solar Retreating",
          tags: [
            "Astronomy",
            "Astrology",
            "Annual Solar Cycle",
            "Solar",
            "Sun",
            "Retreating",
          ],
        }),
      );
    });

    describe("seasons", () => {
      const point = (name: string, at: string): DetectedCalendarEvent => ({
        description: name,
        end: moment.utc(at),
        start: moment.utc(at),
        summary: name,
        tags: [
          "Astronomy",
          "Astrology",
          "Annual Solar Cycle",
          "Solar",
          "Sun",
          name,
        ],
      });
      const seasons = (events: DetectedCalendarEvent[]): string[][] =>
        service
          .detectProgressive(events)
          .filter(
            (event) => event.tags.length === 6 && event.description.length < 7,
          )
          .map((event) => [
            event.description,
            event.start.toISOString(),
            event.end.toISOString(),
          ]);

      it("chains the equinoxes and solstices into the four seasons, each from the point that begins it", () => {
        expect(
          seasons([
            point("Winter Solstice", "2025-12-21T15:03:00.000Z"),
            point("Vernal Equinox", "2026-03-20T14:46:00.000Z"),
            point("Summer Solstice", "2026-06-21T08:24:00.000Z"),
            point("Autumnal Equinox", "2026-09-23T00:05:00.000Z"),
            point("Winter Solstice", "2026-12-21T20:50:00.000Z"),
          ]),
        ).toStrictEqual([
          ["Winter", "2025-12-21T15:03:00.000Z", "2026-03-20T14:46:00.000Z"],
          ["Spring", "2026-03-20T14:46:00.000Z", "2026-06-21T08:24:00.000Z"],
          ["Summer", "2026-06-21T08:24:00.000Z", "2026-09-23T00:05:00.000Z"],
          ["Autumn", "2026-09-23T00:05:00.000Z", "2026-12-21T20:50:00.000Z"],
        ]);
      });

      it("draws a season's symbol and tags it as part of the annual cycle", () => {
        const spring = service
          .detectProgressive([
            point("Vernal Equinox", "2026-03-20T14:46:00.000Z"),
            point("Summer Solstice", "2026-06-21T08:24:00.000Z"),
          ])
          .find((event) => event.description === "Spring");

        expect(spring?.summary).toBe("🌸 Spring");
        expect(spring?.tags).toStrictEqual([
          "Astronomy",
          "Astrology",
          "Annual Solar Cycle",
          "Solar",
          "Sun",
          "Spring",
        ]);
      });

      it("gives a lone equinox or solstice no season", () => {
        expect(
          seasons([point("Vernal Equinox", "2026-03-20T14:46:00.000Z")]),
        ).toStrictEqual([]);
      });

      it("leaves the cross-quarter days and hexadecans out of the seasons", () => {
        expect(
          seasons([
            point("Vernal Equinox", "2026-03-20T14:46:00.000Z"),
            point("Beltane", "2026-05-05T00:00:00.000Z"),
            point("First Hexadecan", "2026-04-05T00:00:00.000Z"),
            point("Summer Solstice", "2026-06-21T08:24:00.000Z"),
          ]),
        ).toStrictEqual([
          ["Spring", "2026-03-20T14:46:00.000Z", "2026-06-21T08:24:00.000Z"],
        ]);
      });
    });

    it("never yields a span that ends before it starts", () => {
      const apsis = (
        kind: "Aphelion" | "Perihelion",
        at: string,
      ): DetectedCalendarEvent => ({
        description: `Solar ${kind}`,
        end: moment.utc(at),
        start: moment.utc(at),
        summary:
          kind === "Perihelion"
            ? "☀️🔥 Solar Perihelion"
            : "☀️❄️ Solar Aphelion",
        tags: [
          "Astronomy",
          "Astrology",
          "Annual Solar Cycle",
          "Solar",
          "Sun",
          kind,
        ],
      });
      // The old duplicate-perihelion pattern, then a correct year.
      const events: DetectedCalendarEvent[] = [
        apsis("Perihelion", "2026-01-03T17:17:00.000Z"),
        apsis("Aphelion", "2026-01-03T18:09:00.000Z"),
        apsis("Perihelion", "2026-01-03T18:10:00.000Z"),
        apsis("Aphelion", "2026-07-06T17:30:00.000Z"),
        apsis("Perihelion", "2027-01-03T02:30:00.000Z"),
      ];

      const spans = service.detectProgressive(events);

      expect(spans.length).toBeGreaterThan(0);

      for (const span of spans) {
        expect(span.end.valueOf()).toBeGreaterThanOrEqual(span.start.valueOf());
      }
    });

    it("returns empty array when no apsis events provided", () => {
      const progressiveEvents = service.detectProgressive([]);

      expect(progressiveEvents).toHaveLength(0);
    });

    it("handles full year cycle with both advancing and retreating", () => {
      const perihelion1: DetectedCalendarEvent = {
        description: "Solar Perihelion",
        end: moment.utc("2024-01-03T12:00:00.000Z"),
        start: moment.utc("2024-01-03T12:00:00.000Z"),
        summary: "☀️🔥 Solar Perihelion",
        tags: [
          "Astronomy",
          "Astrology",
          "Annual Solar Cycle",
          "Solar",
          "Sun",
          "Perihelion",
        ],
      };
      const aphelion: DetectedCalendarEvent = {
        description: "Solar Aphelion",
        end: moment.utc("2024-07-05T12:00:00.000Z"),
        start: moment.utc("2024-07-05T12:00:00.000Z"),
        summary: "☀️❄️ Solar Aphelion",
        tags: [
          "Astronomy",
          "Astrology",
          "Annual Solar Cycle",
          "Solar",
          "Sun",
          "Aphelion",
        ],
      };
      const perihelion2: DetectedCalendarEvent = {
        description: "Solar Perihelion",
        end: moment.utc("2025-01-03T12:00:00.000Z"),
        start: moment.utc("2025-01-03T12:00:00.000Z"),
        summary: "☀️🔥 Solar Perihelion",
        tags: [
          "Astronomy",
          "Astrology",
          "Annual Solar Cycle",
          "Solar",
          "Sun",
          "Perihelion",
        ],
      };

      const progressiveEvents = service.detectProgressive([
        perihelion1,
        aphelion,
        perihelion2,
      ]);

      // Should have both retreating (peri→aph) and advancing (aph→peri)
      expect(progressiveEvents.length).toBeGreaterThanOrEqual(2);

      const retreating = progressiveEvents.find((e) =>
        e.description.includes("Retreating"),
      );
      const advancing = progressiveEvents.find((e) =>
        e.description.includes("Advancing"),
      );

      expect(retreating).toBeDefined();
      expect(advancing).toBeDefined();
    });

    it("filters out non-annual solar cycle events", () => {
      const nonApsisEvent: DetectedCalendarEvent = {
        description: "Not an apsis event",
        end: moment.utc("2024-01-03T12:00:00.000Z"),
        start: moment.utc("2024-01-03T12:00:00.000Z"),
        summary: "Some other event",
        tags: ["Astronomy", "Something Else"],
      };

      const progressiveEvents = service.detectProgressive([nonApsisEvent]);

      expect(progressiveEvents).toHaveLength(0);
    });
  });

  describe("pre- and post- intervals", () => {
    const point = (
      name: string,
      iso: string,
      symbol: string,
    ): DetectedCalendarEvent => ({
      description: name,
      end: moment.utc(iso),
      start: moment.utc(iso),
      summary: `${symbol} ${name}`,
      tags: [
        "Astronomy",
        "Astrology",
        "Annual Solar Cycle",
        "Solar",
        "Sun",
        name,
      ],
    });
    const spanNames = (events: DetectedCalendarEvent[]): string[] =>
      service
        .detectProgressive(events)
        .filter((span) => /^(?:Post|Pre)-/u.test(span.description))
        .map((span) => span.description);

    it("splits the gap from a named point to the next at the hexadecan between", () => {
      expect(
        spanNames([
          point("Vernal Equinox", "2026-03-20T14:46:00Z", "🌸"),
          point("First Hexadecan", "2026-04-12T00:00:00Z", "🌳"),
          point("Beltane", "2026-05-05T00:00:00Z", "🌼"),
        ]),
      ).toStrictEqual([
        "Post-Vernal Equinox (Vernal Equinox to First Hexadecan)",
        "Pre-Beltane (First Hexadecan to Beltane)",
      ]);
    });

    it("names, dates and tags each interval, in the season of the point it starts at", () => {
      const span = service
        .detectProgressive([
          point("Imbolc", "2026-02-04T00:00:00Z", "🐑"),
          point("Fifteenth Hexadecan", "2026-02-28T00:00:00Z", "🌨️"),
          point("Vernal Equinox", "2026-03-20T00:00:00Z", "🌸"),
        ])
        .find((candidate) => candidate.summary.includes("Post-"));

      expect(span).toMatchObject({
        end: moment.utc("2026-02-28T00:00:00Z"),
        start: moment.utc("2026-02-04T00:00:00Z"),
        summary: "🐑 Post-Imbolc",
        tags: [
          "Astronomy",
          "Astrology",
          "Annual Solar Cycle",
          "Solar",
          "Sun",
          "Post-Imbolc",
          "Winter",
        ],
      });
    });

    it("wraps from the last hexadecan to the vernal equinox", () => {
      expect(
        spanNames([
          point("Fifteenth Hexadecan", "2026-02-28T00:00:00Z", "🌨️"),
          point("Vernal Equinox", "2026-03-20T00:00:00Z", "🌸"),
        ]),
      ).toStrictEqual([
        "Pre-Vernal Equinox (Fifteenth Hexadecan to Vernal Equinox)",
      ]);
    });

    it("skips two points that are not neighbors", () => {
      expect(
        spanNames([
          point("Vernal Equinox", "2026-03-20T00:00:00Z", "🌸"),
          point("Beltane", "2026-05-05T00:00:00Z", "🌼"),
        ]),
      ).toStrictEqual([]);
    });
  });

  describe("bodies", () => {
    it("puts the Sun and the Earth on the solar year, its seasons and its apsides", async () => {
      const { instance: events } = await buildTestingModule(
        AnnualSolarCycleEventsService,
        testingModuleOptions,
      );
      const at = (month: number): Moment => moment.utc({ month, year: 2026 });
      const instants = [
        events.buildPerihelionEvent(at(0)),
        events.buildImbolcEvent(at(1)),
        events.buildVernalEquinoxEvent(at(2)),
        events.buildSummerSolsticeEvent(at(5)),
        events.buildAphelionEvent(at(6)),
        events.buildPerihelionEvent(at(12)),
      ];
      const spans = service.detectProgressive(instants);

      expect(spans.map((span) => span.description)).toStrictEqual(
        expect.arrayContaining([
          "Spring",
          SOLAR_ADVANCING_DESCRIPTION,
          SOLAR_RETREATING_DESCRIPTION,
        ]),
      );

      const all = [...instants, ...spans];

      expect(all.map((event) => bodiesOf(event))).toStrictEqual(
        all.map(() => ["Earth", "Sun"]),
      );
    });
  });
});
