import moment, { type Moment } from "moment-timezone";
import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { bodiesOf } from "../../../../../testing/support/attribute-paths";
import { EphemerisModule } from "../../../ephemeris/ephemeris.module";
import { MathService } from "../../../ephemeris/modules/math/math.service";
import { CalendarService } from "../calendar/calendar.service";

import { DailyCyclesBuilderService } from "./daily-cycles-builder.service";
import { DAILY_CYCLE_POINTS } from "./daily-cycles.constants";
import { DailyCyclesService } from "./daily-cycles.service";

import type { DetectedCalendarEvent } from "../../../calendar-events/calendar-events.types";
import type {
  AzimuthElevationEphemeris,
  HorizonPosition,
} from "../../../ephemeris/ephemeris.types";
import type { LogData } from "@codebase/observability";

/** Three consecutive minutes of elevation around `minute`, as an ephemeris. */
function elevationEphemeris(args: {
  elevations: readonly [previous: number, current: number, next: number];
  minute: Moment;
  semidiameter?: number;
}): AzimuthElevationEphemeris {
  const { elevations, minute, semidiameter = 0.27 } = args;
  const [previous, current, next] = elevations;
  const sample = (elevation: number): HorizonPosition => ({
    azimuth: 90,
    eclipticLatitude: 0,
    eclipticLongitude: 0,
    elevation,
    semidiameter,
    trueElevation: elevation,
  });
  return {
    [minute.clone().add(1, "minute").toISOString()]: sample(next),
    [minute.clone().subtract(1, "minute").toISOString()]: sample(previous),
    [minute.toISOString()]: sample(current),
  };
}

describe(DailyCyclesService, () => {
  let service: DailyCyclesService;
  let builder: DailyCyclesBuilderService;

  const testingModuleOptions = {
    imports: [EphemerisModule],
    providers: [
      {
        provide: CalendarService,
        useValue: {
          buildInstantEvent: (args: {
            date: Moment;
            description: string;
            logger: {
              info: (message: string, context?: string, data?: LogData) => void;
            };
            summary: string;
            tags: string[];
            timezone: string;
          }) => {
            const { date, description, logger, summary, tags, timezone } = args;
            const dateString = date.clone().tz(timezone).toISOString(true);
            logger.info("🗓️ Built a calendar event", undefined, {
              at: dateString,
              summary,
            });
            return {
              description,
              end: date,
              start: date,
              summary,
              tags,
            };
          },
        },
      },
      DailyCyclesBuilderService,
      MathService,
    ],
  };

  beforeAll(async () => {
    const { instance, module } = await buildTestingModule(
      DailyCyclesService,
      testingModuleOptions,
    );
    service = instance;
    builder = await module.resolve(DailyCyclesBuilderService);
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      DailyCyclesService,
      testingModuleOptions,
    );

    expect(instance).toBeInstanceOf(DailyCyclesService);
  });

  describe("getBodyEvents", () => {
    const minute = moment.utc("2024-03-21T12:00:00.000Z");
    const solarTags = [
      "Astronomy",
      "Astrology",
      "Daily Solar Cycle",
      "Solar",
      "Sun",
    ];
    const lunarTags = [
      "Astronomy",
      "Astrology",
      "Daily Lunar Cycle",
      "Lunar",
      "Moon",
    ];

    it.each([
      ["sun", "☀️🔼", "Sunrise", [-1.5, -0.8, 0.5], solarTags],
      ["sun", "☀️⏫", "Solar Zenith", [44.9, 45, 44.9], solarTags],
      ["sun", "☀️🔽", "Sunset", [0.5, -0.9, -1.5], solarTags],
      ["sun", "☀️⏬", "Solar Nadir", [-44.9, -45, -44.9], solarTags],
      ["moon", "🌙🔼", "Moonrise", [-1.5, -0.8, 0.5], lunarTags],
      ["moon", "🌙⏫", "Lunar Zenith", [39.9, 40, 39.9], lunarTags],
      ["moon", "🌙🔽", "Moonset", [0.5, -0.9, -1.5], lunarTags],
      ["moon", "🌙⏬", "Lunar Nadir", [-39.9, -40, -39.9], lunarTags],
    ] as const)(
      "detects, for the %s, only %s %s",
      (body, symbol, name, elevations, tags) => {
        expect(
          service.getBodyEvents({
            body,
            ephemeris: elevationEphemeris({ elevations, minute }),
            minute,
          }),
        ).toStrictEqual([
          {
            description: name,
            end: minute,
            start: minute,
            summary: `${symbol} ${name}`,
            tags: [...tags, name],
          },
        ]);
      },
    );

    it.each(["moon", "sun"] as const)(
      "finds nothing while the %s climbs above the horizon",
      (body) => {
        expect(
          service.getBodyEvents({
            body,
            ephemeris: elevationEphemeris({
              elevations: [29, 30, 31],
              minute,
            }),
            minute,
          }),
        ).toStrictEqual([]);
      },
    );
  });

  describe("rise and set", () => {
    const minute = moment.utc("2026-03-20T11:04:00.000Z");
    const sunriseSummary = "☀️🔼 Sunrise";
    const sunsetSummary = "☀️🔽 Sunset";
    const moonriseSummary = "🌙🔼 Moonrise";
    const moonsetSummary = "🌙🔽 Moonset";

    function solarSummaries(elevations: [number, number, number]): string[] {
      return service
        .getBodyEvents({
          body: "sun",
          ephemeris: elevationEphemeris({ elevations, minute }),
          minute,
        })
        .map((event) => event.summary);
    }

    function lunarSummaries(args: {
      elevations: [number, number, number];
      semidiameter: number;
    }): string[] {
      return service
        .getBodyEvents({
          body: "moon",
          ephemeris: elevationEphemeris({ minute, ...args }),
          minute,
        })
        .map((event) => event.summary);
    }

    it("rises the Sun when its true elevation crosses the standard -0.8333 degrees", () => {
      expect(solarSummaries([-0.9, -0.8, -0.7])).toContain(sunriseSummary);
    });

    it("sets the Sun when its true elevation crosses the standard -0.8333 degrees", () => {
      expect(solarSummaries([-0.7, -0.8, -0.9])).toContain(sunsetSummary);
    });

    it("ignores the Sun crossing the old -16 arcminute line above the standard altitude", () => {
      expect(solarSummaries([-0.3, -0.2, -0.1])).toStrictEqual([]);
    });

    it("stamps a rise on the minute nearest the crossing, not the minute after it", () => {
      // Crossing 4 seconds after the previous minute: it belongs to that minute.
      expect(solarSummaries([-0.84, -0.74, -0.64])).not.toContain(
        sunriseSummary,
      );
      // Crossing 10 seconds after this minute: it belongs to this minute.
      expect(solarSummaries([-0.88, -0.84, -0.8])).toContain(sunriseSummary);
    });

    it("stamps a set on the minute nearest the crossing, not the minute after it", () => {
      expect(solarSummaries([-0.83, -0.93, -1.03])).not.toContain(
        sunsetSummary,
      );
      expect(solarSummaries([-0.79, -0.83, -0.87])).toContain(sunsetSummary);
    });

    it("rises the Moon when its upper limb clears refraction and its own semidiameter", () => {
      // Threshold -(34 arcminutes + 0.3 degrees) = -0.8667 degrees.
      expect(
        lunarSummaries({
          elevations: [-0.9, -0.86, -0.82],
          semidiameter: 0.3,
        }),
      ).toContain(moonriseSummary);
      // Threshold -(34 arcminutes + 0.2 degrees) = -0.7667 degrees: not yet risen.
      expect(
        lunarSummaries({
          elevations: [-0.9, -0.86, -0.82],
          semidiameter: 0.2,
        }),
      ).not.toContain(moonriseSummary);
    });

    it("sets the Moon when its upper limb drops below refraction and its own semidiameter", () => {
      expect(
        lunarSummaries({
          elevations: [-0.82, -0.86, -0.9],
          semidiameter: 0.3,
        }),
      ).toContain(moonsetSummary);
      expect(
        lunarSummaries({
          elevations: [-0.82, -0.86, -0.9],
          semidiameter: 0.2,
        }),
      ).not.toContain(moonsetSummary);
    });
  });

  describe("detectProgressive", () => {
    const crossing = (iso: string, name: string): DetectedCalendarEvent => ({
      description: name,
      end: moment.utc(iso),
      start: moment.utc(iso),
      summary: name,
      tags: [
        "Astronomy",
        "Astrology",
        "Daily Lunar Cycle",
        "Lunar",
        "Moon",
        name,
      ],
    });

    it("spans the Moon up from each moonrise to the moonset after it, and down from there to the next moonrise", () => {
      const lunarTags = [
        "Astronomy",
        "Astrology",
        "Daily Lunar Cycle",
        "Lunar",
        "Moon",
      ];
      const [rise, set, nextRise, nextSet] = [
        crossing("2026-03-04T23:50:00Z", "Moonrise"),
        crossing("2026-03-05T13:30:00Z", "Moonset"),
        crossing("2026-03-05T23:50:00Z", "Moonrise"),
        crossing("2026-03-06T14:10:00Z", "Moonset"),
      ] as const;
      const up = {
        description: "Moon Up (Moonrise to Moonset)",
        summary: "🌙 Moon Up",
        tags: [...lunarTags, "Moon Up"],
      };

      expect(
        service.detectProgressive([set, rise, nextSet, nextRise]),
      ).toStrictEqual([
        { ...up, end: set.start, start: rise.start },
        {
          description: "Moon Down (Moonset to Moonrise)",
          end: nextRise.start,
          start: set.start,
          summary: "🌑 Moon Down",
          tags: [...lunarTags, "Moon Down"],
        },
        { ...up, end: nextSet.start, start: nextRise.start },
      ]);
    });

    it("makes no span of a lone moonrise or of none, as at a pole where the Moon neither rises nor sets", () => {
      expect(
        service.detectProgressive([
          crossing("2026-12-20T08:45:00Z", "Moonrise"),
        ]),
      ).toStrictEqual([]);
      expect(service.detectProgressive([])).toStrictEqual([]);
    });

    it("makes no span of two moonsets or two moonrises in a row, since the one between them went unseen", () => {
      expect(
        service
          .detectProgressive([
            crossing("2026-03-05T13:30:00Z", "Moonset"),
            crossing("2026-03-06T13:30:00Z", "Moonset"),
            crossing("2026-03-07T01:00:00Z", "Moonrise"),
            crossing("2026-03-08T01:00:00Z", "Moonrise"),
          ])
          .map((span) => span.summary),
      ).toStrictEqual(["🌑 Moon Down"]);
    });

    it("ignores events that are no moonrise or moonset", () => {
      expect(
        service.detectProgressive([
          crossing("2026-03-05T13:30:00Z", "Sunrise"),
        ]),
      ).toStrictEqual([]);
    });
  });

  describe("bodies", () => {
    /** Every point of a body's day, six hours apart from its rise. */
    const dayOf = (body: "moon" | "sun"): DetectedCalendarEvent[] =>
      DAILY_CYCLE_POINTS.filter((point) => point.body === body).map(
        (point, index) =>
          builder.buildPointEvent(point, moment.utc({ hour: index * 6 })),
      );

    it("puts the Sun and the Earth on every instant of the solar day", () => {
      const events = dayOf("sun");

      expect(events.map((event) => bodiesOf(event))).toStrictEqual([
        ["Earth", "Sun"],
        ["Earth", "Sun"],
        ["Earth", "Sun"],
        ["Earth", "Sun"],
      ]);
    });

    it("puts the Moon and the Earth on the lunar day's instants and the spans paired from them", () => {
      const [rise, ...others] = dayOf("moon");
      const nextRise = { ...rise, start: moment.utc({ hour: 23 }) };
      const instants = [rise, ...others, nextRise].filter(
        (event): event is DetectedCalendarEvent => event !== undefined,
      );
      const spans = service.detectProgressive(instants);

      expect(spans.map((span) => span.summary)).toStrictEqual([
        "🌙 Moon Up",
        "🌑 Moon Down",
      ]);

      const events = [...instants, ...spans];

      expect(events.map((event) => bodiesOf(event))).toStrictEqual(
        events.map(() => ["Earth", "Moon"]),
      );
    });
  });
});
