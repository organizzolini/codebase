import { ConfigModule } from "@nestjs/config";
import { Test } from "@nestjs/testing";
import _ from "lodash";
import moment from "moment-timezone";
import { beforeAll, describe, expect, it } from "vitest";

import { LoggerModule } from "@codebase/observability";

import { EphemerisService } from "../../../../../ephemeris/ephemeris.service";
import { physicalBodies } from "../../../../../ephemeris/modules/ephemeris-constants/ephemeris-bodies.constants";
import { inputSchema } from "../../../../../input/input.constants";
import { AspectEventFormattingService } from "../../../../../perfective/modules/aspects/modules/aspects-utilities/modules/aspect-event-formatting/aspect-event-formatting.service";
import { DeclinationAspectsService } from "../../../../../perfective/modules/aspects/modules/declination-aspects/declination-aspects.service";
import { RetrogradesService } from "../../../../../perfective/modules/orbital-events/modules/retrogrades/retrogrades.service";
import { TwilightsBuilderService } from "../../../../../perfective/modules/twilights/modules/twilights-builder/twilights-builder.service";
import { TWILIGHT_BOUNDARIES } from "../../../../../perfective/modules/twilights/twilights.constants";
import { detectorFamilies } from "../../../../../perfective/perfective.constants";

import { ProgressiveModule } from "./progressive.module";
import { ProgressiveService } from "./progressive.service";

import type { Body } from "../../../../../ephemeris/ephemeris.types";
import type { DetectorFamily } from "../../../../../perfective/perfective.types";
import type { DetectedCalendarEvent } from "../../../../calendar-events.types";

/** Searching window edges took 132 s on a loaded CI runner. */
const EDGE_SEARCH_TIMEOUT_MILLISECONDS = 300_000;

/**
 * Progressive-step tests: the real progressive pass, fed hand-built perfective
 * events and no ephemeris, for windows that open in the middle of an
 * occurrence. Each one used to shift every later span by one occurrence.
 */
describe("progressiveService span pairing", () => {
  let progressiveService: ProgressiveService;
  let aspectEventFormattingService: AspectEventFormattingService;
  let retrogradesService: RetrogradesService;
  let ephemerisService: EphemerisService;
  let twilightsBuilderService: TwilightsBuilderService;
  let declinationAspectsService: DeclinationAspectsService;

  const at = (iso: string): moment.Moment => moment.utc(iso);

  // A sweep of a window takes seconds and its events are only read, so each
  // window is swept once however many tests ask about it.
  const sweeps = new Map<string, DetectedCalendarEvent[]>();
  const sweepWindow = (
    input: ReturnType<typeof inputSchema.parse>,
    families: ReadonlySet<DetectorFamily>,
  ): DetectedCalendarEvent[] => {
    const key = [
      ...families,
      input.start.toISOString(),
      input.end.toISOString(),
      input.latitude,
      input.longitude,
    ].join("|");
    const known = sweeps.get(key);

    if (known !== undefined) {
      return known;
    }

    const events = progressiveService.detect([], input, { families });

    sweeps.set(key, events);

    return events;
  };
  const spans = (
    events: DetectedCalendarEvent[],
    summary: string,
  ): { end: string; start: string }[] =>
    events
      .filter((event) => event.summary === summary)
      .map((event) => ({
        end: event.end.toISOString(),
        start: event.start.toISOString(),
      }))
      .toSorted((first, second) => first.start.localeCompare(second.start));

  const expectNoInvertedSpans = (events: DetectedCalendarEvent[]): void => {
    const inverted = events.filter((event) => event.end.isBefore(event.start));

    expect(inverted.map((event) => event.summary)).toStrictEqual([]);
  };

  beforeAll(async () => {
    const module = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({ ignoreEnvFile: true, isGlobal: true }),
        LoggerModule,
        ProgressiveModule,
      ],
    }).compile();

    progressiveService = module.get(ProgressiveService);
    aspectEventFormattingService = module.get(AspectEventFormattingService, {
      strict: false,
    });
    retrogradesService = module.get(RetrogradesService, { strict: false });
    ephemerisService = module.get(EphemerisService, { strict: false });
    declinationAspectsService = await module.resolve(
      DeclinationAspectsService,
      undefined,
      {
        strict: false,
      },
    );
    twilightsBuilderService = await module.resolve(
      TwilightsBuilderService,
      undefined,
      {
        strict: false,
      },
    );
  });

  /** The Sun crossing the named twilight boundary at a time. */
  function twilight(name: string, iso: string): DetectedCalendarEvent {
    const boundary = TWILIGHT_BOUNDARIES.find(
      (candidate) => candidate.name === name,
    );
    if (boundary === undefined) {
      throw new Error(`No twilight boundary is named ${name}`);
    }

    return twilightsBuilderService.buildBoundaryEvent(boundary, at(iso));
  }

  it("runs each night from tonight's astronomical dusk to tomorrow's dawn", () => {
    const perfective = [
      twilight("Astronomical Dawn", "2026-03-19T09:35:00Z"),
      twilight("Astronomical Dusk", "2026-03-20T00:43:00Z"),
      twilight("Astronomical Dawn", "2026-03-20T09:33:00Z"),
      twilight("Astronomical Dusk", "2026-03-21T00:44:00Z"),
      twilight("Astronomical Dawn", "2026-03-21T09:32:00Z"),
      twilight("Astronomical Dusk", "2026-03-22T00:45:00Z"),
    ];

    const progressive = progressiveService.detect(perfective);

    expect(spans(progressive, "🌃 Night")).toStrictEqual([
      { end: "2026-03-20T09:33:00.000Z", start: "2026-03-20T00:43:00.000Z" },
      { end: "2026-03-21T09:32:00.000Z", start: "2026-03-21T00:44:00.000Z" },
    ]);

    expectNoInvertedSpans(progressive);
  });

  it(
    "finds the true boundaries of the parallels in orb through a window",
    { timeout: EDGE_SEARCH_TIMEOUT_MILLISECONDS },
    () => {
      const input = inputSchema.parse({
        endDate: "2026-03-11",
        latitude: 51.4779,
        longitude: 0,
        startDate: "2026-03-10",
      });
      const spans = progressiveService.detect([], input, {
        families: new Set(["declinationAspects"]),
      });
      const isInOrb = (
        span: DetectedCalendarEvent,
        minute: moment.Moment,
      ): boolean => {
        const bodies = physicalBodies.filter((body) =>
          span.tags.includes(_.startCase(body)),
        );
        const [first, second] = bodies;
        if (first === undefined || second === undefined) {
          return false;
        }
        const declinations = declinationAspectsService.getDeclinations({
          bodies,
          coordinateEphemerisByBody:
            ephemerisService.getCoordinateEphemerisByBody({
              bodies,
              end: minute,
              start: minute,
              timezone: "UTC",
            }),
          minute,
        });

        return (
          declinationAspectsService.getOrbMargin({
            aspect: span.tags.includes("Parallel")
              ? "parallel"
              : "contraparallel",
            bodies: [first, second],
            declinations,
          }) >= 0
        );
      };
      const wrong = spans.filter(
        (span) =>
          !isInOrb(span, span.start) ||
          !isInOrb(span, span.end) ||
          isInOrb(span, span.start.clone().subtract(1, "minute")) ||
          isInOrb(span, span.end.clone().add(1, "minute")),
      );

      expect(spans.length).toBeGreaterThan(0);
      expect(wrong.map((span) => span.summary)).toStrictEqual([]);
    },
  );

  it(
    "gives a parallel the same span from either of two overlapping windows",
    { timeout: EDGE_SEARCH_TIMEOUT_MILLISECONDS },
    () => {
      const sweep = (
        startDate: string,
        endDate: string,
      ): DetectedCalendarEvent[] => {
        const input = inputSchema.parse({
          endDate,
          latitude: 51.4779,
          longitude: 0,
          startDate,
        });
        // A sweep covers the whole of its last day.
        const end = at(`${endDate}T23:59:00Z`);
        const coordinateEphemerisByBody =
          ephemerisService.getCoordinateEphemerisByBody({
            bodies: [...physicalBodies],
            end: end.clone().add(1, "minute"),
            start: input.start.clone().subtract(1, "minute"),
            timezone: "UTC",
          });
        const perfective = _.range(
          end.diff(input.start, "minutes") + 1,
        ).flatMap((offset) =>
          declinationAspectsService.detect({
            coordinateEphemerisByBody,
            minute: input.start.clone().add(offset, "minutes"),
          }),
        );

        return progressiveService.detect(perfective, input, {
          families: new Set(["declinationAspects"]),
        });
      };
      const bounds = (events: DetectedCalendarEvent[]): string[] =>
        events
          .filter(
            (event) =>
              event.start.isBefore("2026-03-12T00:00:00Z") &&
              event.end.isAfter("2026-03-11T00:00:00Z"),
          )
          .map(
            (event) =>
              `${event.summary} ${event.start.toISOString()} ${event.end.toISOString()}`,
          )
          .toSorted((first, second) => first.localeCompare(second));

      const earlier = bounds(sweep("2026-03-10", "2026-03-11"));

      // The first window sweeps a boundary the second has to search for.
      expect(earlier.join("\n")).toContain("2026-03-10T");
      expect(earlier).toStrictEqual(bounds(sweep("2026-03-11", "2026-03-12")));
    },
  );

  it("keeps evening astronomical twilight forward when it ends after local midnight", () => {
    const perfective = [
      twilight("Astronomical Dusk", "2026-06-19T22:28:00Z"),
      twilight("Nautical Dusk", "2026-06-20T21:34:00Z"),
      twilight("Astronomical Dusk", "2026-06-20T22:29:00Z"),
      twilight("Nautical Dusk", "2026-06-21T21:34:00Z"),
    ];

    const progressive = progressiveService.detect(perfective);

    expect(
      spans(progressive, "🌌 Astronomical Twilight (Evening)"),
    ).toStrictEqual([
      { end: "2026-06-20T22:29:00.000Z", start: "2026-06-20T21:34:00.000Z" },
    ]);

    expectNoInvertedSpans(progressive);
  });

  it("emits no retrograde span for a window between two Mercury retrogrades", () => {
    // Station times are illustrative: only their order matters to pairing.
    const station = (
      direction: "direct" | "retrograde",
      iso: string,
    ): DetectedCalendarEvent =>
      retrogradesService.buildRetrogradeEvent({
        body: "mercury",
        direction,
        timestamp: at(iso),
      });
    const between = progressiveService.detect([
      station("direct", "2026-07-23T21:00:00Z"),
      station("retrograde", "2026-10-24T07:00:00Z"),
    ]);
    const control = progressiveService.detect([
      station("retrograde", "2026-06-29T17:00:00Z"),
      station("direct", "2026-07-23T21:00:00Z"),
    ]);

    expect(spans(between, "☿↩️ Mercury Retrograde")).toStrictEqual([]);
    expect(spans(control, "☿↩️ Mercury Retrograde")).toStrictEqual([
      { end: "2026-07-23T21:00:00.000Z", start: "2026-06-29T17:00:00.000Z" },
    ]);

    expectNoInvertedSpans(between);
    expectNoInvertedSpans(control);
  });

  it("pairs every later occurrence of an aspect when the window opens inside its orb", () => {
    const aspectEvent = (
      phase: "dissolving" | "forming",
      iso: string,
    ): DetectedCalendarEvent =>
      aspectEventFormattingService.assembleSimpleAspectEvent({
        aspectName: "square",
        aspectSymbol: "□",
        aspectTag: "Major Aspect",
        body1: "sun",
        body2: "mars",
        log: () => {},
        phase,
        timestamp: at(iso),
      });
    const perfective = [
      aspectEvent("dissolving", "2026-01-02T00:00:00Z"),
      aspectEvent("forming", "2026-03-01T00:00:00Z"),
      aspectEvent("dissolving", "2026-03-20T00:00:00Z"),
      aspectEvent("forming", "2026-06-01T00:00:00Z"),
      aspectEvent("dissolving", "2026-06-25T00:00:00Z"),
    ];

    const progressive = progressiveService.detect(perfective);
    const aspectSpans = progressive
      .filter((event) => event.tags.includes("Major Aspect"))
      .map((event) => ({
        end: event.end.toISOString(),
        start: event.start.toISOString(),
      }));

    expect(aspectSpans).toStrictEqual([
      { end: "2026-03-20T00:00:00.000Z", start: "2026-03-01T00:00:00.000Z" },
      { end: "2026-06-25T00:00:00.000Z", start: "2026-06-01T00:00:00.000Z" },
    ]);

    expectNoInvertedSpans(progressive);
  });

  describe(
    "a window inside one season",
    { timeout: EDGE_SEARCH_TIMEOUT_MILLISECONDS },
    () => {
      it("builds only the solar year spans around it, with true boundaries", () => {
        const events = progressiveService.detect(
          [],
          inputSchema.parse({
            endDate: "2026-06-10",
            latitude: 51.4779,
            longitude: 0,
            startDate: "2026-06-01",
          }),
          { families: new Set(["solarCycle"]) },
        );
        const days = events
          .filter((event) => !/Advancing|Retreating/u.test(event.summary))
          .map(
            (event) =>
              `${event.summary}|${event.start.toISOString().slice(0, 10)}|${event.end.toISOString().slice(0, 10)}`,
          )
          .toSorted((first, second) => first.localeCompare(second));

        expect(days).toStrictEqual(
          [
            "🌸 Spring|2026-03-20|2026-06-21",
            "🌼 Beltane to Litha|2026-05-05|2026-06-21",
            "🌞 Pre-Summer Solstice|2026-05-28|2026-06-21",
            "🔆 Brighter Half of the Year|2026-03-20|2026-09-23",
            "🌅 Brightening Half of the Year|2025-12-21|2026-06-21",
          ].toSorted((first, second) => first.localeCompare(second)),
        );
      });
    },
  );

  describe(
    "windows touching the range's limits",
    { timeout: EDGE_SEARCH_TIMEOUT_MILLISECONDS },
    () => {
      // Greenwich keeps UTC in 1900 and 2100, so the window edges are the limits.
      const greenwich = { latitude: 51.4779, longitude: 0 };
      const first = at("1900-01-01T00:00:00Z");
      const last = at("2100-12-31T23:59:00Z");
      // Every family but the parallels, which no case below asks about.
      const clippedFamilies = new Set(
        detectorFamilies.filter((family) => family !== "declinationAspects"),
      );
      const families = [
        ["a simple aspect", ["Simple Aspect"]],
        ["a compound aspect", ["Compound Aspect"]],
        ["a retrograde period", ["Retrogrades"]],
        ["a direct period", ["Directs"]],
        ["a stay in a sign", ["Ingress"]],
        ["a stay in a decan", ["Decan"]],
        ["a stay on one side of a peak", ["Peak"]],
        ["a Moon phase", ["Monthly Lunar Cycle"]],
        ["a lunar approach or recession", ["Lunar Apsides"]],
        ["a twilight, daylight or night", ["Twilight"]],
        ["a planetary visibility or half of one", ["Planetary Phase"]],
        ["a season", ["Annual Solar Cycle"]],
      ] as const;
      const clipped = (
        window: { endDate: string; startDate: string },
        edge: "end" | "start",
      ): DetectedCalendarEvent[] =>
        sweepWindow(
          inputSchema.parse({ ...greenwich, ...window }),
          clippedFamilies,
        ).filter((event) =>
          edge === "start" ? event.start.isSame(first) : event.end.isSame(last),
        );

      it.each(families)("keeps %s at the first minute", (_name, [tag]) => {
        const events = clipped(
          { endDate: "1900-01-02", startDate: "1900-01-01" },
          "start",
        );

        expect(events.some((event) => event.tags.includes(tag))).toBe(true);
      });

      it.each(families.filter(([, [tag]]) => tag !== "Compound Aspect"))(
        "keeps %s at the last minute",
        (_name, [tag]) => {
          const events = clipped(
            { endDate: "2100-12-31", startDate: "2100-12-30" },
            "end",
          );

          expect(events.some((event) => event.tags.includes(tag))).toBe(true);
        },
      );

      it.each([
        [{ endDate: "1900-01-02", startDate: "1900-01-01" }, "start"],
        [{ endDate: "2100-12-31", startDate: "2100-12-30" }, "end"],
      ] as const)(
        "keeps the solar year's spans clipped in %o",
        (window, edge) => {
          const summaries = clipped(window, edge).map((event) => event.summary);

          expect(summaries).toStrictEqual(
            expect.arrayContaining([
              "☃️ Winter",
              "☃️ Yule to Imbolc",
              "🌅 Brightening Half of the Year",
              "🔅 Darker Half of the Year",
            ]),
          );
          expect(summaries).not.toContain("🍂 Autumn");
        },
      );

      it("leaves no span outside the range or empty", () => {
        for (const [window, edge] of [
          [{ endDate: "1900-01-02", startDate: "1900-01-01" }, "start"],
          [{ endDate: "2100-12-31", startDate: "2100-12-30" }, "end"],
        ] as const) {
          const events = sweepWindow(
            inputSchema.parse({ ...greenwich, ...window }),
            clippedFamilies,
          );

          expect(events.every((event) => !event.start.isBefore(first))).toBe(
            true,
          );
          expect(events.every((event) => !event.end.isAfter(last))).toBe(true);
          expect(events.every((event) => event.end.isAfter(event.start))).toBe(
            true,
          );
          expect(clipped(window, edge).length).toBeGreaterThan(0);
        }
      });
    },
  );

  describe(
    "sign stays at the window edges",
    { timeout: EDGE_SEARCH_TIMEOUT_MILLISECONDS },
    () => {
      // None of these crosses a sign boundary on 20-21 March 2026, so with no
      // ingress in view each has exactly one stay, cut off at both ends.
      const slowBodies = [
        "jupiter",
        "neptune",
        "pluto",
        "saturn",
        "uranus",
      ] as const;
      const request = {
        endDate: "2026-03-21",
        latitude: 39.949_309,
        longitude: -75.171_69,
        startDate: "2026-03-20",
      };
      const input = inputSchema.parse(request);
      const ingressesOnly = new Set<DetectorFamily>(["ingresses"]);
      const staysOf = (
        events: DetectedCalendarEvent[],
        body: Body,
      ): DetectedCalendarEvent[] =>
        events.filter(
          (event) =>
            event.tags.includes("Ingress") &&
            event.tags.includes(_.startCase(body)) &&
            !event.tags.includes("Decan") &&
            !event.tags.includes("Peak"),
        );
      const signIndexAt = (
        body: Body,
        minute: moment.Moment,
        degrees = 30,
      ): number => {
        const ephemeris = ephemerisService.getCoordinateEphemerisByBody({
          bodies: [body],
          end: minute,
          start: minute,
          timezone: "UTC",
        });

        return Math.floor(
          ephemerisService.getCoordinateFromEphemeris(
            EphemerisService.getBodyEphemeris(ephemeris, body),
            minute.toISOString(),
            "longitude",
          ) / degrees,
        );
      };

      it("gives each slow body one stay that opens and closes outside the window", () => {
        const events = sweepWindow(input, ingressesOnly);

        for (const body of slowBodies) {
          const [stay, ...rest] = staysOf(events, body);

          expect(rest).toStrictEqual([]);
          expect(stay?.start.isBefore(input.start)).toBe(true);
          expect(stay?.end.isAfter(input.end.clone().add(1, "day"))).toBe(true);
        }
      });

      it("starts and ends each stay on the minute the sign changes", () => {
        const events = sweepWindow(input, ingressesOnly);

        for (const body of slowBodies) {
          const [stay] = staysOf(events, body);
          if (stay === undefined) {
            throw new Error(`No stay for ${body}`);
          }
          const inside = signIndexAt(body, stay.start);

          expect(
            signIndexAt(body, stay.start.clone().subtract(1, "minute")),
          ).not.toBe(inside);
          expect(
            signIndexAt(body, stay.end.clone().subtract(1, "minute")),
          ).toBe(inside);
          expect(signIndexAt(body, stay.end)).not.toBe(inside);
        }
      });

      it.each([
        ["Decan", 10],
        ["Peak", 15],
      ] as const)(
        "starts and ends each %s stay on the minute its slice changes",
        (tag, degrees) => {
          const events = sweepWindow(input, ingressesOnly);

          for (const body of slowBodies) {
            const [stay, ...rest] = events.filter(
              (event) =>
                event.tags.includes(tag) &&
                event.tags.includes(_.startCase(body)),
            );
            if (stay === undefined) {
              throw new Error(`No ${tag} stay for ${body}`);
            }
            const inside = signIndexAt(body, stay.start, degrees);

            expect(rest).toStrictEqual([]);
            expect(stay.start.isBefore(input.start)).toBe(true);
            expect(stay.end.isAfter(input.end.clone().add(1, "day"))).toBe(
              true,
            );
            expect(
              signIndexAt(
                body,
                stay.start.clone().subtract(1, "minute"),
                degrees,
              ),
            ).not.toBe(inside);
            expect(
              signIndexAt(
                body,
                stay.end.clone().subtract(1, "minute"),
                degrees,
              ),
            ).toBe(inside);
            expect(signIndexAt(body, stay.end, degrees)).not.toBe(inside);
          }
        },
      );

      it("is the same stay whichever window finds it", () => {
        const later = inputSchema.parse({
          ...request,
          endDate: "2026-03-23",
          startDate: "2026-03-22",
        });
        const key = (events: DetectedCalendarEvent[]): string[] =>
          staysOf(events, "pluto").map(
            (event) =>
              `${event.summary}|${event.start.toISOString()}|${event.end.toISOString()}`,
          );

        expect(key(sweepWindow(later, ingressesOnly))).toStrictEqual(
          key(sweepWindow(input, ingressesOnly)),
        );
      });
    },
  );
});
