import { describe, expect, it } from "vitest";

import { scanSkyfieldCalendarEvents } from "./skyfield-almanac.utilities";

import type { CalendarEventRecord } from "../../../calendar-frame/events-api.types";
import type {
  EventFilterNode,
  EventFilterQuery,
} from "../../../query-bar/components/filter-strip/hooks/use-filter-query/event-filters.types";

const NOON = Date.parse("2026-06-21T12:00:00.000Z");

function makeEvent(
  id: string,
  name: string,
  tagIds: readonly string[],
  overrides?: Readonly<{ end?: Date; start?: Date }>,
): CalendarEventRecord {
  return {
    color: null,
    durationMinutes: 60,
    end: overrides?.end ?? new Date("2026-06-21T18:00:00.000Z"),
    id,
    name,
    note: name,
    start: overrides?.start ?? new Date("2026-06-21T06:00:00.000Z"),
    tags: tagIds.map((tagId) => ({
      depth: 1,
      id: tagId,
      name: tagId,
      names: [tagId],
      path: tagId,
    })),
    timezone: "UTC",
  };
}

describe(scanSkyfieldCalendarEvents, () => {
  it.each([
    ["before", -60_000, ["peregrine"]],
    ["at", 0, ["domicile"]],
    ["after", 60_000, ["domicile"]],
  ])(
    "gives a planet the dignity of the sign it is in just %s an ingress",
    (_moment, offsetMs, expected) => {
      const ingress = new Date("2026-06-21T12:00:00.000Z");
      const tags = ["body_venus"];
      const events = [
        makeEvent("gemini", "Venus in Gemini", [...tags, "dignity_peregrine"], {
          end: ingress,
        }),
        makeEvent(
          "ingress",
          "Venus Ingress Taurus",
          [...tags, "dignity_domicile"],
          { end: ingress, start: ingress },
        ),
        makeEvent("taurus", "Venus in Taurus", [...tags, "dignity_domicile"], {
          start: ingress,
        }),
      ];

      const { bodyEvents } = scanSkyfieldCalendarEvents(
        events,
        ingress.getTime() + offsetMs,
      );

      expect(bodyEvents.get("venus")?.map((entry) => entry.slug)).toStrictEqual(
        expected,
      );
    },
  );

  it("ignores daily events and collects almanac layers from active celestial events", () => {
    const events: CalendarEventRecord[] = [
      makeEvent("daily-1", "Sunrise", ["solar-day_sunrise", "body_sun"]),
      makeEvent("retro-1", "Mercury Retrograde", [
        "body_mercury",
        "direction_retrograde",
      ]),
      makeEvent("syn-1", "Venus Evening Star", [
        "body_venus",
        "synodic-stage_visibility",
      ]),
      makeEvent("dig-1", "Sun in Leo Domicile", [
        "body_sun",
        "sign_leo",
        "dignity_domicile",
      ]),
      makeEvent("moon-1", "Full Moon", ["moon-phase_full"]),
      makeEvent("apsis-1", "Lunar Perigee", ["lunar-apsis_perigee"]),
      makeEvent("helios-1", "Perihelion", ["solar-apsis_perihelion"]),
      makeEvent("eclipse-1", "Total Solar Eclipse", ["eclipse_solar-eclipse"]),
      makeEvent("aspect-1", "Sun Square Mars", [
        "body_sun",
        "body_mars",
        "simple-aspect_square",
      ]),
      makeEvent("compound-1", "Grand Trine", [
        "body_sun",
        "body_jupiter",
        "body_saturn",
        "compound-aspect_grand-trine",
      ]),
      makeEvent("wheel-1", "Summer Solstice", [
        "season_summer",
        "year-division_eighths",
        "year-division_hexadecans",
        "sign-portion_first-decan",
        "sign-portion_first-half",
      ]),
    ];

    const result = scanSkyfieldCalendarEvents(events, NOON);

    expect(result.bodyEvents.get("mercury")?.[0]?.kind).toBe("motion");
    expect(result.bodyEvents.get("venus")?.[0]?.kind).toBe("synodic");
    expect(
      result.bodyEvents.get("sun")?.some((e) => e.kind === "dignity"),
    ).toBe(true);
    expect(result.bodyEvents.get("sun")?.some((e) => e.kind === "helios")).toBe(
      true,
    );
    expect(
      result.bodyEvents.get("moon")?.some((e) => e.kind === "lunar_phase"),
    ).toBe(true);
    expect(
      result.bodyEvents.get("moon")?.some((e) => e.kind === "lunar_apsis"),
    ).toBe(true);
    expect(result.eclipses).toHaveLength(1);
    expect(result.eclipses[0]?.kind).toBe("solar");
    expect(result.aspects.some((a) => a.slug === "square")).toBe(true);
    expect(result.aspects.some((a) => a.compoundSlug === "grand_trine")).toBe(
      true,
    );
    expect(result.signs).toContain("decans");
    expect(result.signs).toContain("halves");
    expect(result.wheel).toContain("summer");
    expect(result.wheel).toContain("hexadecans");
    expect(result.wheel).toContain("intervals");
  });

  it("seeds bodies, signs, and wheel tokens from filter hints even on quiet days", () => {
    const filter: EventFilterQuery = {
      combinator: "and",
      id: "almanac-test-filter",
      rules: [
        {
          id: "r1",
          operator: "is_any_of",
          path: ["tag:sign"],
          type: "rule",
          value: [
            "eclipse_lunar-eclipse",
            "moon-phase_full",
            "year-division_wheel-sixteenths",
            "sign_aries",
            "body_mars",
          ],
        },
      ],
      type: "group",
    };

    const result = scanSkyfieldCalendarEvents([], NOON, { filter });

    expect(result.bodies).toContain("sun");
    expect(result.bodies).toContain("moon");
    expect(result.bodies).toContain("north_lunar_node");
    expect(result.bodies).toContain("mars");
    expect(result.signs).toContain("aries");
    expect(result.wheel).toContain("quarters");
    expect(result.wheel).toContain("eighths");
    expect(result.wheel).toContain("hexadecans");
    expect(result.wheel).toContain("intervals");
  });

  it("includes instantaneous events within 12 hours and excludes inactive spans", () => {
    const events: CalendarEventRecord[] = [
      makeEvent("instant-near", "Exact Eclipse", ["eclipse_lunar-eclipse"], {
        end: new Date(NOON + 3_600_000),
        start: new Date(NOON + 3_600_000),
      }),
      makeEvent("expired", "Old Retrograde", ["direction_retrograde"], {
        end: new Date("2026-06-01T00:00:00.000Z"),
        start: new Date("2026-05-01T00:00:00.000Z"),
      }),
    ];

    const result = scanSkyfieldCalendarEvents(events, NOON);

    expect(result.eclipses).toHaveLength(1);
    expect(result.bodyEvents.size).toBe(0);
  });

  it("deduplicates repeated body/eclipse/aspect events and handles sign_transit and helios filter hints", () => {
    const events: CalendarEventRecord[] = [
      makeEvent("retro-dup-1", "Mercury Retrograde", [
        "body_mercury",
        "direction_retrograde",
      ]),
      makeEvent("retro-dup-2", "Mercury Retrograde Duplicate", [
        "body_mercury",
        "direction_retrograde",
      ]),
      makeEvent("eclipse-dup", "Solar Eclipse", [
        "eclipse-type_partial",
        "eclipse_solar-eclipse",
      ]),
      makeEvent("aspect-dup-1", "Sun Square Mars", [
        "body_sun",
        "body_mars",
        "simple-aspect_square",
      ]),
      makeEvent("aspect-dup-2", "Mars Square Sun", [
        "body_mars",
        "body_sun",
        "simple-aspect_square",
      ]),
      makeEvent("aspect-unknown", "Unknown Aspect", [
        "body_sun",
        "body_venus",
        "simple-aspect_not-real",
      ]),
      makeEvent("compound-pair", "Two-Body Compound", [
        "body_sun",
        "body_mercury",
        "compound-aspect_pair",
      ]),
    ];

    const filter: EventFilterQuery = {
      combinator: "and",
      id: "hint-filter",
      rules: [
        {
          id: "r1",
          operator: "is_any_of",
          path: ["tag:sign"],
          type: "rule",
          value: ["event-type_sign-transit", "solar-apsis_perihelion"],
        },
      ],
      type: "group",
    };

    const result = scanSkyfieldCalendarEvents(events, NOON, { filter });

    expect(result.bodyEvents.get("mercury")).toHaveLength(1);
    expect(result.eclipses).toHaveLength(1);
    expect(result.aspects.filter((a) => a.slug === "square")).toHaveLength(1);
    expect(result.aspects.some((a) => a.compoundSlug === "pair")).toBe(true);
    expect(result.signs).toHaveLength(12);
    expect(result.wheel).toContain("helios");

    // Handles non-array filter values, unknown body/sign hints, and timeMs <= 0 fallback
    const edgeFilter: EventFilterQuery = {
      combinator: "and",
      id: "edge-filter",
      rules: [
        {
          id: "r-scalar",
          operator: "is",
          path: ["name"],
          type: "rule",
          value: "not-an-array",
        },
        {
          id: "r-unknown",
          operator: "is_any_of",
          path: ["tag:body"],
          type: "rule",
          value: ["body_vulcan", "sign_ophiuchus", "year-division_eighths"],
        },
      ],
      type: "group",
    };

    const edge = scanSkyfieldCalendarEvents(
      [
        makeEvent("edge-1", "Edge", [
          "body_vulcan",
          "sign_ophiuchus",
          "year-division_wheel-sixteenths",
          "event-type_simple-aspect",
        ]),
      ],
      0,
      { filter: edgeFilter },
    );

    expect(edge.bodies).toContain("sun");
    expect(edge.bodies).not.toContain("vulcan");
    expect(edge.signs).not.toContain("ophiuchus");
    expect(edge.wheel).toContain("eighths");
    expect(edge.wheel).not.toContain("intervals");

    const activeInterval = scanSkyfieldCalendarEvents(
      [makeEvent("interval-1", "Interval", ["year-division_wheel-sixteenths"])],
      NOON,
    );

    expect(activeInterval.wheel).toContain("hexadecans");
    expect(activeInterval.wheel).toContain("intervals");

    // Synodic filter seeds Sun, Mercury, Venus, Mars; range-window bodies stay plotted when inactive at timeMs
    const synodicFilter: EventFilterQuery = {
      combinator: "and",
      id: "view-synodic",
      rules: [
        {
          id: "syn-0",
          operator: "is_any_of",
          path: ["tag:event-type"],
          type: "rule",
          value: ["event-type_synodic-phase"],
        },
      ],
      type: "group",
    };
    const synodicGap = scanSkyfieldCalendarEvents(
      [
        makeEvent(
          "saturn-later",
          "Saturn Opposition",
          ["body_saturn", "synodic-stage_opposition"],
          {
            end: new Date("2026-07-05T00:00:00.000Z"),
            start: new Date("2026-07-01T00:00:00.000Z"),
          },
        ),
      ],
      NOON,
      { filter: synodicFilter },
    );

    for (const slug of ["sun", "mercury", "venus", "mars", "saturn"]) {
      expect(synodicGap.bodies).toContain(slug);
    }
    expect(synodicGap.bodyEvents.size).toBe(0);

    // Explicit Body filter keeps excluded bodies (such as Moon) out even when events involve them
    const bodyFilter: EventFilterQuery = {
      combinator: "and",
      id: "view-aspects-no-moon",
      rules: [
        {
          id: "body-picked",
          operator: "is_any_of",
          path: ["tag:body"],
          type: "rule",
          value: ["body_sun", "body-type_planet"],
        },
        {
          id: "aspect-picked",
          operator: "is_any_of",
          path: ["tag:aspect"],
          type: "rule",
          value: ["event-type_simple-aspect", "event-type_compound-aspect"],
        },
      ],
      type: "group",
    };
    const filtered = scanSkyfieldCalendarEvents(
      [
        makeEvent("moon-jup", "Moon trine Jupiter", [
          "body_moon",
          "body_jupiter",
          "simple-aspect_trine",
        ]),
        makeEvent("sun-jup", "Sun trine Jupiter", [
          "body_sun",
          "body_jupiter",
          "simple-aspect_trine",
        ]),
        makeEvent("chiron-tsq", "Chiron, Jupiter, Pluto t-square", [
          "body_chiron",
          "body_jupiter",
          "body_pluto",
          "compound-aspect_t-square",
        ]),
      ],
      NOON,
      { filter: bodyFilter },
    );

    expect(filtered.bodies).toContain("sun");
    expect(filtered.bodies).toContain("jupiter");
    expect(filtered.bodies).not.toContain("moon");
    expect(filtered.bodies).not.toContain("chiron");
    expect(filtered.aspects.map((a) => a.eventId)).toStrictEqual(["sun-jup"]);

    // Body `is_none_of` excludes the named bodies and classes instead of plotting them
    const excludeFilter: EventFilterQuery = {
      combinator: "and",
      id: "view-aspects-exclude",
      rules: [
        {
          id: "body-excluded",
          operator: "is_none_of",
          path: ["tag:body"],
          type: "rule",
          value: ["body_moon", "body-type_asteroid", "body-type_point"],
        },
        {
          id: "aspect-picked",
          operator: "is_any_of",
          path: ["tag:aspect"],
          type: "rule",
          value: ["event-type_simple-aspect", "event-type_compound-aspect"],
        },
      ],
      type: "group",
    };
    const excluded = scanSkyfieldCalendarEvents(
      [
        makeEvent("sun-saturn", "Sun square Saturn", [
          "body_sun",
          "body_saturn",
          "simple-aspect_square",
        ]),
        makeEvent("moon-saturn", "Moon square Saturn", [
          "body_moon",
          "body_saturn",
          "simple-aspect_square",
        ]),
        makeEvent("moon-full", "Full Moon", ["moon-phase_full"]),
        makeEvent("saturn-retro-1", "Saturn Retrograde", [
          "body_saturn",
          "direction_retrograde",
        ]),
        makeEvent("saturn-retro-2", "Saturn Retrograde Duplicate", [
          "body_saturn",
          "direction_retrograde",
        ]),
        makeEvent("solar-eclipse", "Solar Eclipse", [
          "eclipse_solar-eclipse",
          "eclipse-type_annular",
        ]),
        makeEvent("winter-solstice", "Winter Solstice", [
          "year-division_quarters",
        ]),
      ],
      NOON,
      { filter: excludeFilter },
    );

    expect(excluded.bodies).toStrictEqual(["sun", "saturn"]);
    expect(excluded.bodyEvents.get("moon")).toBeUndefined();
    expect(excluded.bodyEvents.get("saturn")).toHaveLength(1);
    expect(excluded.eclipses).toHaveLength(1);
    expect(excluded.aspects.map((a) => a.eventId)).toStrictEqual([
      "sun-saturn",
    ]);
  });

  it.each(["year-event_pre-beltane", "year-event_post-vernal-equinox"])(
    "draws every sixteenth of the wheel when filtering on %s",
    (key) => {
      const { wheel } = scanSkyfieldCalendarEvents([], NOON, {
        filter: {
          combinator: "and",
          id: "sixteenths",
          rules: [
            {
              id: "span",
              operator: "is_any_of",
              path: ["tag:year-event"],
              type: "rule",
              value: [key],
            },
          ],
          type: "group",
        },
      });

      expect(wheel).toStrictEqual(
        expect.arrayContaining(["eighths", "hexadecans", "intervals"]),
      );
    },
  );

  it("unlocks the eighths for a Wheel span, on the day and from a filter", () => {
    const event = makeEvent("wheel-1", "Litha to Lammas", [
      "year-division_wheel-eighths",
    ]);
    const scanned = scanSkyfieldCalendarEvents([event], NOON);
    const hinted = scanSkyfieldCalendarEvents([], NOON, {
      filter: {
        combinator: "and",
        id: "filter",
        rules: [
          {
            id: "rule",
            operator: "is_any_of",
            path: ["tag:year-division"],
            type: "rule",
            value: ["year-division_wheel-eighths"],
          },
        ],
        type: "group",
      },
    });

    expect(scanned.wheel).toContain("eighths");
    expect(hinted.wheel).toContain("eighths");
  });

  it("draws no longitude chord for a declination aspect", () => {
    const tags = [
      "body_sun",
      "body_venus",
      "simple-aspect_parallel",
      "aspect-nature_neutral",
      "temporality_perfective",
    ];

    const { aspects } = scanSkyfieldCalendarEvents(
      [makeEvent("parallel-1", "Sun Venus Parallel", tags)],
      NOON,
    );

    expect(aspects).toStrictEqual([]);
  });

  it("names every body of its own event on a chord two patterns share", () => {
    const result = scanSkyfieldCalendarEvents(
      [
        makeEvent("trine", "Grand Trine", [
          "body_sun",
          "body_jupiter",
          "body_saturn",
          "compound-aspect_grand-trine",
        ]),
        makeEvent("kite", "Kite", [
          "body_sun",
          "body_jupiter",
          "body_mars",
          "body_venus",
          "compound-aspect_kite",
        ]),
      ],
      NOON,
    );
    const shared = result.aspects.filter(
      (aspect) => aspect.bodyASlug === "sun" && aspect.bodyBSlug === "jupiter",
    );

    expect(shared.map((aspect) => aspect.bodySlugs)).toStrictEqual([
      ["sun", "jupiter", "mars", "venus"],
    ]);
    expect(
      result.aspects.find((aspect) => aspect.bodyASlug === "saturn")?.bodySlugs,
    ).toStrictEqual(["sun", "jupiter", "saturn"]);
  });

  it("names both bodies of a simple aspect", () => {
    const result = scanSkyfieldCalendarEvents(
      [
        makeEvent("square", "Sun square Mars", [
          "body_sun",
          "body_mars",
          "body-type_luminary",
          "body-type_planet",
          "body-class_personal",
          "body-polarity_malefic",
          "simple-aspect_square",
        ]),
      ],
      NOON,
    );

    expect(result.aspects.map((aspect) => aspect.bodySlugs)).toStrictEqual([
      ["sun", "mars"],
    ]);
  });

  it("takes a compound chord's pattern from its Compound Aspect value", () => {
    const result = scanSkyfieldCalendarEvents(
      [
        makeEvent("tsq", "T-Square", [
          "body_sun",
          "body_jupiter",
          "body_saturn",
          "focal-body_saturn-focal",
          "compound-size_3-bodies",
          "event-type_compound-aspect",
          "compound-aspect_t-square",
        ]),
      ],
      NOON,
    );

    expect(
      new Set(result.aspects.map((aspect) => aspect.compoundSlug)),
    ).toStrictEqual(new Set(["t_square"]));
  });

  it("plots only an event's own bodies, not every body of their types", () => {
    const { bodies } = scanSkyfieldCalendarEvents(
      [
        makeEvent("retro", "Mars Retrograde", [
          "body_mars",
          "body-type_planet",
          "body-class_personal",
          "body-polarity_malefic",
          "direction_retrograde",
        ]),
      ],
      NOON,
      {
        filter: {
          combinator: "and",
          id: "direction",
          rules: [
            {
              id: "rule",
              operator: "is_any_of",
              path: ["tag:direction"],
              type: "rule",
              value: ["direction_retrograde"],
            },
          ],
          type: "group",
        },
      },
    );

    expect(bodies).toStrictEqual(["mars"]);
  });

  it.each([
    ["body-class_social", ["jupiter", "saturn"]],
    ["body-class_main-belt", ["ceres", "pallas", "juno", "vesta"]],
    ["body-polarity_benefic", ["venus", "jupiter"]],
    ["event-type_lunar-phase", ["sun", "moon"]],
    ["event-type_lunar-apsis", ["sun", "moon"]],
    ["event-type_solar-year", ["sun"]],
    ["year-event_beltane", ["sun"]],
    ["event-type_solar-day", []],
    ["event-type_lunar-day", []],
    ["lunar-day_moonrise", []],
  ])("seeds the bodies a filter on %s names", (key, expected) => {
    const { bodies, wheel } = scanSkyfieldCalendarEvents([], NOON, {
      filter: {
        combinator: "and",
        id: "filter",
        rules: [
          {
            id: "rule",
            operator: "is_any_of",
            path: ["tag:body"],
            type: "rule",
            value: [key],
          },
        ],
        type: "group",
      },
    });

    expect(bodies).toStrictEqual(expected);
    expect(wheel.includes("eighths")).toBe(key === "year-event_beltane");
  });

  it("reads a station as the body's motion", () => {
    const { bodyEvents } = scanSkyfieldCalendarEvents(
      [
        makeEvent("station", "Mars Stations Retrograde", [
          "body_mars",
          "station_stations-retrograde",
        ]),
      ],
      NOON,
    );

    expect(bodyEvents.get("mars")).toMatchObject([
      { kind: "motion", slug: "stations-retrograde" },
    ]);
  });

  it("keeps a focused body plotted, but never against a filter", () => {
    const rule = (
      operator: "contains_any_of" | "is_none_of",
      tag: string,
    ): EventFilterNode => ({
      id: tag,
      operator,
      path: ["tag:body"],
      type: "rule" as const,
      value: [tag],
    });
    const scan = (include: string, exclude?: string): readonly string[] =>
      scanSkyfieldCalendarEvents([], NOON, {
        filter: {
          combinator: "and",
          id: "focus",
          rules: [
            rule("contains_any_of", include),
            ...(exclude === undefined ? [] : [rule("is_none_of", exclude)]),
          ],
          type: "group",
        },
        focusBodySlugs: ["mars"],
      }).bodies;

    expect(scan("simple-aspect_square")).toContain("mars");
    expect(scan("simple-aspect_square", "body-type_planet")).not.toContain(
      "mars",
    );
    expect(scan("body-type_luminary")).not.toContain("mars");
  });
});
