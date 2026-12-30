import _ from "lodash";
import moment from "moment-timezone";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { bodiesOf } from "../../../../../../../testing/support/attribute-paths";
import { ProgressiveUtilitiesService } from "../../../../../progressive-utilities/progressive-utilities.service";

import { EclipseEventService } from "./eclipse-event.service";

import type { DetectedCalendarEvent } from "../../../../../calendar-events/calendar-events.types";

describe(EclipseEventService, () => {
  let service: EclipseEventService;
  let progressiveUtilitiesService: ProgressiveUtilitiesService;

  const testingModuleOptions = { mocks: [ProgressiveUtilitiesService] };

  beforeAll(async () => {
    const { instance, module } = await buildTestingModule(
      EclipseEventService,
      testingModuleOptions,
    );

    service = instance;
    progressiveUtilitiesService = await module.resolve(
      ProgressiveUtilitiesService,
    );
  });

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      EclipseEventService,
      testingModuleOptions,
    );

    expect(instance).toBeInstanceOf(EclipseEventService);
  });

  describe("building an eclipse event", () => {
    it.each([
      ["geocentric", "beginning", "🌐", "▶️", "begins", "Geocentric"],
      ["geocentric", "maximum", "🌐", "🎯", "maximum", "Geocentric"],
      ["geocentric", "ending", "🌐", "◀️", "ends", "Geocentric"],
      [
        "topocentric",
        "beginning",
        "📍",
        "▶️",
        "begins",
        "Topocentric Visibility",
      ],
    ] as const)(
      "names a %s eclipse's %s, solar and lunar",
      (frame, phase, frameSymbol, phaseSymbol, word, frameTag) => {
        const date = moment.utc("2024-04-08T18:00:00.000Z");
        const solar = service.buildSolarEclipseEvent({
          date,
          frame,
          phase,
          type: "annular",
        });
        const lunar = service.buildLunarEclipseEvent({
          date,
          frame,
          phase,
          type: "total",
        });

        expect([solar.summary, lunar.summary]).toStrictEqual([
          `${frameSymbol}☀️🐉${phaseSymbol} Annular Solar Eclipse ${word}`,
          `${frameSymbol}🌙🐉${phaseSymbol} Total Lunar Eclipse ${word}`,
        ]);
        expect([solar.description, lunar.description]).toStrictEqual([
          `Annular Solar Eclipse ${word} (${frameTag})`,
          `Total Lunar Eclipse ${word} (${frameTag})`,
        ]);
        expect(solar.tags).toStrictEqual(
          expect.arrayContaining([
            "Annular",
            "Solar",
            frameTag,
            _.capitalize(phase),
          ]),
        );
        expect(lunar.tags).toStrictEqual(
          expect.arrayContaining([
            "Total",
            "Lunar",
            frameTag,
            _.capitalize(phase),
          ]),
        );

        for (const event of [solar, lunar]) {
          expect(event.start).toStrictEqual(date);
          expect(event.end).toStrictEqual(date);
        }
      },
    );
  });

  describe("detectProgressive", () => {
    /** An eclipse's beginning or ending as the detector tags it. */
    const boundary = (
      kind: "Lunar" | "Solar",
      frameTag: string,
      iso: string,
      type?: string,
    ): DetectedCalendarEvent => ({
      description: `${kind} Eclipse (${frameTag})`,
      end: moment.utc(iso),
      start: moment.utc(iso),
      summary: `${kind} Eclipse`,
      tags: [
        "Astronomy",
        "Astrology",
        "Eclipse",
        "Sun",
        "Moon",
        kind,
        frameTag,
        ...(type === undefined ? [] : [type]),
      ],
    });

    it.each([
      ["Geocentric", "🌐", "Partial", "Penumbral", 0],
      ["Topocentric Visibility", "📍", "Hybrid", "Total", 2],
    ])(
      "creates %s spans, %s, of a %s solar and a %s lunar eclipse",
      (frameTag, symbol, solarType, lunarType, earlierPairings) => {
        const solar = [
          boundary("Solar", frameTag, "2024-04-08T18:00:00.000Z", solarType),
          boundary("Solar", frameTag, "2024-04-08T19:00:00.000Z"),
        ] satisfies [DetectedCalendarEvent, DetectedCalendarEvent];
        const lunar = [
          boundary("Lunar", frameTag, "2024-09-18T02:00:00.000Z", lunarType),
          boundary("Lunar", frameTag, "2024-09-18T03:00:00.000Z"),
        ] satisfies [DetectedCalendarEvent, DetectedCalendarEvent];
        // Pairs are asked for by frame, then lunar before solar.
        const pairProgressiveEvents = vi.mocked(
          progressiveUtilitiesService.pairProgressiveEvents,
        );
        for (let pairing = 0; pairing < 4; pairing++) {
          pairProgressiveEvents.mockReturnValueOnce(
            [[lunar], [solar]][pairing - earlierPairings] ?? [],
          );
        }

        expect(
          service
            .detectProgressive([...solar, ...lunar])
            .map((event) => [event.description, event.summary]),
        ).toStrictEqual([
          [
            `${lunarType} Lunar Eclipse (${frameTag})`,
            `${symbol}🌙🐉 ${lunarType} Lunar Eclipse (${frameTag})`,
          ],
          [
            `${solarType} Solar Eclipse (${frameTag})`,
            `${symbol}☀️🐉 ${solarType} Solar Eclipse (${frameTag})`,
          ],
        ]);
      },
    );

    it("returns empty array when no eclipse events exist", () => {
      vi.mocked(progressiveUtilitiesService.pairProgressiveEvents)
        .mockReturnValueOnce([])
        .mockReturnValueOnce([])
        .mockReturnValueOnce([])
        .mockReturnValueOnce([]);

      const result = service.detectProgressive([
        {
          description: "Unrelated",
          end: moment.utc("2024-01-01T00:00:00.000Z"),
          start: moment.utc("2024-01-01T00:00:00.000Z"),
          summary: "Unrelated",
          tags: ["Astronomy"],
        },
      ]);

      expect(result).toStrictEqual([]);
    });

    it("leaves the type out of a span whose beginning carries none", () => {
      const beginning = boundary(
        "Lunar",
        "Geocentric",
        "2024-03-25T05:00:00.000Z",
      );
      const ending = boundary(
        "Lunar",
        "Geocentric",
        "2024-03-25T07:00:00.000Z",
      );
      vi.mocked(progressiveUtilitiesService.pairProgressiveEvents)
        .mockReturnValueOnce([[beginning, ending]])
        .mockReturnValue([]);

      const [span] = service.detectProgressive([beginning, ending]);

      expect(span?.description).toBe("Lunar Eclipse (Geocentric)");
      expect(span?.tags).toStrictEqual([
        "Astronomy",
        "Astrology",
        "Eclipse",
        "Sun",
        "Moon",
        "Lunar",
        "Geocentric",
      ]);
    });
  });

  describe("bodies", () => {
    it.each(["geocentric", "topocentric"] as const)(
      "puts the Sun, the Moon and the Earth on every %s eclipse, solar and lunar, and pairs each with its own kind",
      async (frame) => {
        const { instance } = await buildTestingModule(EclipseEventService, {
          providers: [ProgressiveUtilitiesService],
        });
        const instant = (
          kind: "buildLunarEclipseEvent" | "buildSolarEclipseEvent",
          phase: "beginning" | "ending",
          date: string,
        ): DetectedCalendarEvent =>
          instance[kind]({
            date: moment.utc(date),
            frame,
            phase,
            type: "total",
          });
        const instants = [
          instant(
            "buildLunarEclipseEvent",
            "beginning",
            "2026-03-03T09:00:00Z",
          ),
          instant("buildLunarEclipseEvent", "ending", "2026-03-03T12:00:00Z"),
          instant(
            "buildSolarEclipseEvent",
            "beginning",
            "2026-08-12T16:00:00Z",
          ),
          instant("buildSolarEclipseEvent", "ending", "2026-08-12T19:00:00Z"),
        ];
        const spans = instance.detectProgressive(instants);

        expect(
          spans.map((span) => [
            span.start.toISOString(),
            span.end.toISOString(),
          ]),
        ).toStrictEqual([
          ["2026-03-03T09:00:00.000Z", "2026-03-03T12:00:00.000Z"],
          ["2026-08-12T16:00:00.000Z", "2026-08-12T19:00:00.000Z"],
        ]);

        const events = [...instants, ...spans];

        expect(events.map((event) => bodiesOf(event))).toStrictEqual(
          events.map(() => ["Earth", "Moon", "Sun"]),
        );
      },
    );
  });
});
