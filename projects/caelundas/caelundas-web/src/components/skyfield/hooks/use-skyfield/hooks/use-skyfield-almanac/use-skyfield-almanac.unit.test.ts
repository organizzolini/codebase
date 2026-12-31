import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createEventRecord } from "../../../../../../../testing/calendar/calendar-records";
import {
  excludingRule,
  filterRule,
} from "../../../../../../../testing/event-filters";

import { useSkyfieldAlmanac } from "./use-skyfield-almanac";

import type { CalendarEventRecord } from "../../../../../calendar-frame/events-api.types";

const { scanSkyfieldCalendarEvents } = renderHook(() => useSkyfieldAlmanac())
  .result.current;

const NOON = Date.parse("2026-06-21T12:00:00.000Z");

/** The first decan and half, as a filter names them. */
const FIRST_PORTIONS = ["sign-portion-first-decan", "sign-portion-first-half"];

function makeEvent(
  id: string,
  name: string,
  attributeIds: readonly string[],
  overrides?: Readonly<{ end?: Date; start?: Date }>,
): CalendarEventRecord {
  return createEventRecord({
    attributes: attributeIds.map((attributeId) => ({
      depth: 1,
      id: attributeId,
      name: attributeId,
      names: [attributeId],
      path: attributeId,
    })),
    durationMinutes: 60,
    end: overrides?.end ?? new Date("2026-06-21T18:00:00.000Z"),
    id,
    name,
    note: name,
    start: overrides?.start ?? new Date("2026-06-21T06:00:00.000Z"),
  });
}

describe(useSkyfieldAlmanac, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useSkyfieldAlmanac());

    expect(result.current).toStrictEqual({
      scanSkyfieldCalendarEvents: expect.any(Function) as unknown,
    });
  });

  it.each([
    ["before", -60_000, ["peregrine"]],
    ["at", 0, ["domicile"]],
    ["after", 60_000, ["domicile"]],
  ])(
    "gives a planet the dignity of the sign it is in just %s an ingress",
    (_moment, offsetMs, expected) => {
      const ingress = new Date("2026-06-21T12:00:00.000Z");
      const attributes = ["body-venus"];
      const events = [
        makeEvent(
          "gemini",
          "Venus in Gemini",
          [...attributes, "dignity-peregrine"],
          {
            end: ingress,
          },
        ),
        makeEvent(
          "ingress",
          "Venus Ingress Taurus",
          [...attributes, "dignity-domicile"],
          {
            end: ingress,
            start: ingress,
          },
        ),
        makeEvent(
          "taurus",
          "Venus in Taurus",
          [...attributes, "dignity-domicile"],
          {
            start: ingress,
          },
        ),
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
      makeEvent("daily-1", "Sunrise", ["solar-day-sunrise", "body-sun"]),
      makeEvent("retro-1", "Mercury Retrograde", [
        "body-mercury",
        "direction-retrograde",
      ]),
      makeEvent("syn-1", "Venus Evening Star", [
        "body-venus",
        "synodic-phase-morning-visibility",
      ]),
      makeEvent("dig-1", "Sun in Leo Domicile", [
        "body-sun",
        "sign-leo",
        "dignity-domicile",
      ]),
      makeEvent("moon-1", "Full Moon", ["lunar-phase-full-moon"]),
      makeEvent("apsis-1", "Lunar Perigee", ["lunar-apsides-perigee"]),
      makeEvent("helios-1", "Perihelion", ["solar-apsides-perihelion"]),
      makeEvent("eclipse-1", "Total Solar Eclipse", [
        "eclipse-type-total-solar",
      ]),
      makeEvent("aspect-1", "Sun Square Mars", [
        "body-sun",
        "body-mars",
        "simple-aspect-square",
      ]),
      makeEvent("compound-1", "Grand Trine", [
        "body-sun",
        "body-jupiter",
        "body-saturn",
        "compound-aspect-grand-trine",
      ]),
      makeEvent("wheel-1", "Summer Solstice", [
        "season-summer",
        "year-division-eighths",
        "year-division-sixteenths",
        "sign-portion-first-decan",
        "sign-portion-first-half",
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
    const filter = [
      filterRule("sign", "IS", [
        "eclipse-type-total-lunar",
        "lunar-phase-full-moon",
        "year-division-sixteenths",
        "sign-aries",
        "body-mars",
      ]),
    ];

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

  it.each(["conjunction", "opposition"])("draws a chord for a %s", (slug) => {
    const { aspects } = scanSkyfieldCalendarEvents(
      [
        makeEvent("aspect", "Sun Aspect Mars", [
          "body-sun",
          "body-mars",
          `simple-aspect-${slug}`,
        ]),
      ],
      NOON,
    );

    expect(aspects.map((aspect) => aspect.slug)).toStrictEqual([slug]);
  });

  it.each([
    [
      "names",
      [filterRule("sign-portion", "IS", FIRST_PORTIONS)],
      ["first_decan", "first_half"],
    ],
    [
      "names beside a rule that rules one out",
      [
        filterRule("sign-portion", "IS", FIRST_PORTIONS),
        excludingRule("sign-portion", "IS", ["sign-portion-first-half"]),
      ],
      ["first_decan"],
    ],
    ["rules out", [excludingRule("sign-portion", "IS", FIRST_PORTIONS)], []],
    [
      "names no part of, but the whole sign",
      [filterRule("sign-portion", "IS", ["sign-portion-whole-sign"])],
      [],
    ],
  ])(
    "asks for the glyphs of the sign portions a filter %s",
    (_, filter, portions) => {
      const { signs } = scanSkyfieldCalendarEvents([], NOON, { filter });

      expect(signs).toContain("aries");
      expect(signs.filter((sign) => /decan|half/u.test(sign))).toStrictEqual(
        portions,
      );
    },
  );

  it("keeps a portion's glyphs to the signs the filter names", () => {
    const filter = [
      filterRule("sign", "IS", ["sign-leo"]),
      filterRule("sign-portion", "IS", ["sign-portion-second-half"]),
    ];

    const { signs } = scanSkyfieldCalendarEvents([], NOON, { filter });

    expect(new Set(signs)).toStrictEqual(new Set(["leo", "second_half"]));
  });

  it("takes no hint from a rule that excludes what it names", () => {
    const filter = [excludingRule("text", "CONTAINS", ["body-mars"])];

    const result = scanSkyfieldCalendarEvents([], NOON, { filter });

    // With no hint at all the sky draws every body, not only the one excluded.
    expect(result.bodies).toContain("venus");
  });

  it("includes instantaneous events within 12 hours and excludes inactive spans", () => {
    const events: CalendarEventRecord[] = [
      makeEvent("instant-near", "Exact Eclipse", ["eclipse-type-total-lunar"], {
        end: new Date(NOON + 3_600_000),
        start: new Date(NOON + 3_600_000),
      }),
      makeEvent("expired", "Old Retrograde", ["direction-retrograde"], {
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
        "body-mercury",
        "direction-retrograde",
      ]),
      makeEvent("retro-dup-2", "Mercury Retrograde Duplicate", [
        "body-mercury",
        "direction-retrograde",
      ]),
      makeEvent("eclipse-dup", "Solar Eclipse", [
        "eclipse-type-partial-solar",
        "eclipse-type-partial-solar",
      ]),
      makeEvent("aspect-dup-1", "Sun Square Mars", [
        "body-sun",
        "body-mars",
        "simple-aspect-square",
      ]),
      makeEvent("aspect-dup-2", "Mars Square Sun", [
        "body-mars",
        "body-sun",
        "simple-aspect-square",
      ]),
      makeEvent("aspect-unknown", "Unknown Aspect", [
        "body-sun",
        "body-venus",
        "simple-aspect-not-real",
      ]),
      makeEvent("compound-pair", "Two-Body Compound", [
        "body-sun",
        "body-mercury",
        "compound-aspect-pair",
      ]),
    ];

    const filter = [
      filterRule("sign", "IS", ["event-type-sign", "solar-apsides-perihelion"]),
    ];

    const result = scanSkyfieldCalendarEvents(events, NOON, { filter });

    expect(result.bodyEvents.get("mercury")).toHaveLength(1);
    expect(result.eclipses).toHaveLength(1);
    expect(result.aspects.filter((a) => a.slug === "square")).toHaveLength(1);
    expect(result.aspects.some((a) => a.compoundSlug === "pair")).toBe(true);
    expect(result.signs).toHaveLength(12);
    expect(result.wheel).toContain("helios");

    // Handles unknown body/sign hints, and timeMs <= 0 fallback
    const edgeFilter = [
      filterRule("body", "IS", [
        "body-vulcan",
        "sign-ophiuchus",
        "year-division-eighths",
      ]),
    ];

    const edge = scanSkyfieldCalendarEvents(
      [
        makeEvent("edge-1", "Edge", [
          "body-vulcan",
          "sign-ophiuchus",
          "year-division-sixteenths",
          "event-type-aspect",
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
      [
        makeEvent("interval-1", "Pre-Beltane", [
          "year-division-sixteenths",
          "year-event-pre-beltane",
        ]),
      ],
      NOON,
    );

    expect(activeInterval.wheel).toContain("hexadecans");
    expect(activeInterval.wheel).toContain("intervals");

    // Synodic filter seeds Sun, Mercury, Venus, Mars; range-window bodies stay plotted when inactive at timeMs
    const synodicFilter = [
      filterRule("synodic-phase", "IS", ["synodic-phase"]),
    ];
    const synodicGap = scanSkyfieldCalendarEvents(
      [
        makeEvent(
          "saturn-later",
          "Saturn Opposition",
          ["body-saturn", "synodic-phase-solar-opposition"],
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
    const bodyFilter = [
      filterRule("body", "IS", ["body-sun", "body-type-planet"]),
      filterRule("aspect", "IS", ["event-type-aspect", "aspect-type-compound"]),
    ];
    const filtered = scanSkyfieldCalendarEvents(
      [
        makeEvent("moon-jup", "Moon trine Jupiter", [
          "body-moon",
          "body-jupiter",
          "simple-aspect-trine",
        ]),
        makeEvent("sun-jup", "Sun trine Jupiter", [
          "body-sun",
          "body-jupiter",
          "simple-aspect-trine",
        ]),
        makeEvent("chiron-tsq", "Chiron, Jupiter, Pluto t-square", [
          "body-chiron",
          "body-jupiter",
          "body-pluto",
          "compound-aspect-t-square",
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
    const excludeFilter = [
      excludingRule("body", "IS", [
        "body-moon",
        "body-type-asteroid",
        "body-type-point",
      ]),
      filterRule("aspect", "IS", ["event-type-aspect", "aspect-type-compound"]),
    ];
    const excluded = scanSkyfieldCalendarEvents(
      [
        makeEvent("sun-saturn", "Sun square Saturn", [
          "body-sun",
          "body-saturn",
          "simple-aspect-square",
        ]),
        makeEvent("moon-saturn", "Moon square Saturn", [
          "body-moon",
          "body-saturn",
          "simple-aspect-square",
        ]),
        makeEvent("moon-full", "Full Moon", ["lunar-phase-full-moon"]),
        makeEvent("saturn-retro-1", "Saturn Retrograde", [
          "body-saturn",
          "direction-retrograde",
        ]),
        makeEvent("saturn-retro-2", "Saturn Retrograde Duplicate", [
          "body-saturn",
          "direction-retrograde",
        ]),
        makeEvent("solar-eclipse", "Solar Eclipse", [
          "event-type-eclipse",
          "eclipse-type-annular-solar",
        ]),
        makeEvent("winter-solstice", "Winter Solstice", [
          "year-division-quarters",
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

  it.each(["year-event-pre-beltane", "year-event-post-vernal-equinox"])(
    "draws every sixteenth of the wheel when filtering on %s",
    (key) => {
      const { wheel } = scanSkyfieldCalendarEvents([], NOON, {
        filter: [filterRule("year-event", "IS", [key])],
      });

      expect(wheel).toStrictEqual(
        expect.arrayContaining(["eighths", "hexadecans", "intervals"]),
      );
    },
  );

  it("unlocks the eighths for a Wheel span, on the day and from a filter", () => {
    const event = makeEvent("wheel-1", "Litha to Lammas", [
      "year-division-eighths",
    ]);
    const scanned = scanSkyfieldCalendarEvents([event], NOON);
    const hinted = scanSkyfieldCalendarEvents([], NOON, {
      filter: [filterRule("year-division", "IS", ["year-division-eighths"])],
    });

    expect(scanned.wheel).toContain("eighths");
    expect(hinted.wheel).toContain("eighths");
  });

  it("draws no longitude chord for a declination aspect", () => {
    const attributes = [
      "body-sun",
      "body-venus",
      "simple-aspect-parallel",
      "aspect-nature-neutral",
      "temporality-perfective",
    ];

    const { aspects } = scanSkyfieldCalendarEvents(
      [makeEvent("parallel-1", "Sun Venus Parallel", attributes)],
      NOON,
    );

    expect(aspects).toStrictEqual([]);
  });

  it("names every body of its own event on a chord two patterns share", () => {
    const result = scanSkyfieldCalendarEvents(
      [
        makeEvent("trine", "Grand Trine", [
          "body-sun",
          "body-jupiter",
          "body-saturn",
          "compound-aspect-grand-trine",
        ]),
        makeEvent("kite", "Kite", [
          "body-sun",
          "body-jupiter",
          "body-mars",
          "body-venus",
          "compound-aspect-kite",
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
          "body-sun",
          "body-mars",
          "body-type-luminary",
          "body-type-planet",
          "body-class-personal",
          "body-polarity-malefic",
          "simple-aspect-square",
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
          "body-sun",
          "body-jupiter",
          "body-saturn",
          "focal-body-saturn-focal",
          "compound-size-3-bodies",
          "aspect-type-compound",
          "compound-aspect-t-square",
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
          "body-mars",
          "body-type-planet",
          "body-class-personal",
          "body-polarity-malefic",
          "direction-retrograde",
        ]),
      ],
      NOON,
      {
        filter: [filterRule("direction", "IS", ["direction-retrograde"])],
      },
    );

    expect(bodies).toStrictEqual(["mars"]);
  });

  it.each([
    ["body-class-social", ["jupiter", "saturn"]],
    ["body-class-main-belt", ["ceres", "pallas", "juno", "vesta"]],
    ["body-polarity-benefic", ["venus", "jupiter"]],
    ["event-type-lunar", ["sun", "moon"]],
    ["lunar-apsides", ["sun", "moon"]],
    ["lunar-phase-full-moon", ["sun", "moon"]],
    ["event-type-solar", ["sun"]],
    ["year-event-beltane", ["sun"]],
    ["event-type-terrestrial", []],
    ["lunar-day-moonrise", []],
  ])("seeds the bodies a filter on %s names", (key, expected) => {
    const { bodies, wheel } = scanSkyfieldCalendarEvents([], NOON, {
      filter: [filterRule("event-type", "IS", [key])],
    });

    expect(bodies).toStrictEqual(expected);
    expect(wheel.includes("eighths")).toBe(key === "year-event-beltane");
  });

  it("reads a station as the body's motion", () => {
    const { bodyEvents } = scanSkyfieldCalendarEvents(
      [
        makeEvent("station", "Mars Stations Retrograde", [
          "body-mars",
          "direction-retrograde",
          "temporality-boundary",
        ]),
      ],
      NOON,
    );

    expect(bodyEvents.get("mars")).toMatchObject([
      { kind: "motion", slug: "stations-retrograde" },
    ]);
  });

  it("keeps a focused body plotted, but never against a filter", () => {
    const scan = (include: string, exclude?: string): readonly string[] =>
      scanSkyfieldCalendarEvents([], NOON, {
        filter: [
          filterRule("body", "IS", [include]),
          ...(exclude === undefined
            ? []
            : [excludingRule("body", "IS", [exclude])]),
        ],
        focusBodySlugs: ["mars"],
      }).bodies;

    expect(scan("simple-aspect-square")).toContain("mars");
    expect(scan("simple-aspect-square", "body-type-planet")).not.toContain(
      "mars",
    );
    expect(scan("body-type-luminary")).not.toContain("mars");
  });

  it("plots only the bodies a body filter names, a comparison naming none", () => {
    const events = [
      makeEvent("aspect", "Venus Square Mars", [
        "body-venus",
        "body-mars",
        "simple-aspect-square",
      ]),
      makeEvent("phase", "Full Moon", ["lunar-phase-full-moon"]),
      makeEvent("season", "Spring", ["season-spring", "sign-x"]),
    ];
    const { aspects, bodies, bodyEvents, signs, wheel } =
      scanSkyfieldCalendarEvents(events, NOON, {
        filter: [
          filterRule("body", "IS", ["body-venus"]),
          filterRule("hour", "GREATER_THAN", [3]),
        ],
      });

    expect(bodies).toStrictEqual(["venus"]);
    expect(aspects).toStrictEqual([]);
    expect(bodyEvents.has("moon")).toBe(false);
    expect(signs).toContain("leo");
    expect(wheel).toContain("spring");
  });

  it("keeps the signs and the wheel under a body filter alone, as every link has one", () => {
    const body = filterRule("body", "IS", ["body-sun", "body-moon"]);
    const full = scanSkyfieldCalendarEvents([], NOON);
    const bodies = scanSkyfieldCalendarEvents([], NOON, { filter: [body] });
    const aries = scanSkyfieldCalendarEvents([], NOON, {
      filter: [body, filterRule("sign", "IS", ["sign-aries"])],
    });

    expect(bodies.bodies).toStrictEqual(["sun", "moon"]);
    expect(bodies.signs).toStrictEqual(full.signs);
    expect(bodies.wheel).toStrictEqual(full.wheel);
    expect(aries.signs).toStrictEqual(["aries"]);
    expect(aries.wheel).toStrictEqual([]);
  });

  it("draws one eclipse for an event carrying an attribute twice, and one chord for a two body pattern", () => {
    const events = [
      makeEvent("eclipse", "Solar Eclipse", [
        "eclipse-type-total-solar",
        "eclipse-type-total-solar",
      ]),
      makeEvent("pattern", "Venus Mars Stellium", [
        "body-venus",
        "body-mars",
        "compound-aspect-stellium",
      ]),
    ];
    const { aspects, eclipses } = scanSkyfieldCalendarEvents(events, NOON);

    expect(eclipses).toHaveLength(1);
    expect(aspects).toHaveLength(1);
    expect(aspects[0]?.slug).toBe("stellium");
  });
});
