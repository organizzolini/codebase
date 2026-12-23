import { describe, expect, it } from "vitest";

import { applySkyfieldAlmanacSvg } from "./skyfield-almanac-svg.utilities";
import { positionBodyLabels } from "./skyfield-body-shapes.utilities";

import type {
  SkyfieldAlmanacSnapshot,
  SkyfieldBodyDetail,
  SkyfieldBodyEventDetail,
  SkyfieldBodyPoint,
} from "../../../../hooks/use-skyfield/skyfield.types";

function createSpinGroup(): SVGElement {
  const container = document.createElement("div");

  container.innerHTML =
    '<svg xmlns="http://www.w3.org/2000/svg"><g data-skyfield-spin=""><g data-layer="bodies"></g></g></svg>';

  const spin = container.querySelector<SVGElement>("[data-skyfield-spin]");

  if (spin === null) {
    throw new Error("Missing spin group");
  }

  return spin;
}

const BODIES = new Map<string, SkyfieldBodyPoint>([
  ["mercury", { x: 120, y: -40 }],
  ["moon", { x: 200, y: 100 }],
  ["sun", { x: 50, y: 80 }],
  ["venus", { x: 90, y: -10 }],
]);

const BODY_DETAILS: readonly SkyfieldBodyDetail[] = [
  {
    color: "#fbbf24",
    declinationDegrees: 23,
    eclipticLongitudeDegrees: 90,
    glyph: "☉",
    name: "Sun",
    radius: 6,
    rightAscensionHours: 6,
    signDegrees: 0,
    signName: "Cancer",
    slug: "sun",
  },
  {
    color: "#e2e8f0",
    declinationDegrees: 20,
    eclipticLongitudeDegrees: 270,
    glyph: "☽",
    name: "Moon",
    radius: 5,
    rightAscensionHours: 18,
    signDegrees: 0,
    signName: "Capricorn",
    slug: "moon",
  },
  {
    color: "#cbd5e1",
    declinationDegrees: 18,
    eclipticLongitudeDegrees: 105,
    glyph: "☿",
    name: "Mercury",
    radius: 4,
    rightAscensionHours: 7,
    signDegrees: 15,
    signName: "Cancer",
    slug: "mercury",
  },
  {
    color: "#fde68a",
    declinationDegrees: 21,
    eclipticLongitudeDegrees: 120,
    glyph: "♀",
    name: "Venus",
    radius: 4.5,
    rightAscensionHours: 8,
    signDegrees: 0,
    signName: "Leo",
    slug: "venus",
  },
];

describe(applySkyfieldAlmanacSvg, () => {
  it("renders aspects, eclipses, and body overlay layers before the bodies layer", () => {
    const spinGroup = createSpinGroup();
    const almanac: SkyfieldAlmanacSnapshot = {
      aspects: [
        {
          bodyASlug: "sun",
          bodyBSlug: "moon",
          bodySlugs: ["sun", "moon"],
          color: "#f87171",
          eventId: "aspect-opp",
          glyph: "☍",
          group: "major",
          name: "Opposition",
          slug: "opposition",
        },
        {
          bodyASlug: "sun",
          bodyBSlug: "venus",
          bodySlugs: ["sun", "venus"],
          color: "#a78bfa",
          compoundSlug: "yod",
          eventId: "aspect-yod",
          glyph: "✦",
          group: "compound",
          name: "Yod",
          slug: "yod",
        },
      ],
      bodies: ["sun", "moon", "mercury", "venus"],
      bodyEvents: new Map([
        [
          "mercury",
          [
            {
              eventId: "ev-retro",
              kind: "motion",
              name: "Mercury Retrograde",
              slug: "retrograde",
            },
            {
              eventId: "ev-station",
              kind: "motion",
              name: "Mercury Station",
              slug: "station",
            },
            {
              eventId: "ev-pro",
              kind: "motion",
              name: "Mercury Prograde",
              slug: "prograde",
            },
          ],
        ],
        [
          "moon",
          [
            {
              eventId: "ev-full",
              kind: "lunar_phase",
              name: "Full Moon",
              slug: "full",
            },
            {
              eventId: "ev-new",
              kind: "lunar_phase",
              name: "New Moon",
              slug: "new",
            },
            {
              eventId: "ev-wax",
              kind: "lunar_phase",
              name: "Waxing Crescent",
              slug: "waxing-crescent",
            },
            {
              eventId: "ev-perigee",
              kind: "lunar_apsis",
              name: "Lunar Perigee",
              slug: "perigee",
            },
          ],
        ],
        [
          "sun",
          [
            {
              eventId: "ev-peri",
              kind: "helios",
              name: "Perihelion",
              slug: "perihelion",
            },
            {
              eventId: "ev-dom",
              kind: "dignity",
              name: "Domicile",
              slug: "domicile",
            },
          ],
        ],
        [
          "venus",
          [
            {
              eventId: "ev-bright",
              kind: "synodic",
              name: "Greatest Brilliancy",
              slug: "brightest_eastern-brightest",
            },
            {
              eventId: "ev-morn",
              kind: "synodic",
              name: "Morning Widening",
              slug: "widening_morning-widening",
            },
          ],
        ],
      ]),
      eclipses: [
        {
          color: "#fbbf24",
          eventId: "eclipse-1",
          glyph: "☀︎",
          kind: "solar",
          name: "Total Solar Eclipse",
        },
      ],
      signs: ["cancer"],
      wheel: ["quarters"],
    };

    applySkyfieldAlmanacSvg(spinGroup, {
      almanac,
      bodies: BODIES,
      bodyDetails: BODY_DETAILS,
      transformSuffix: "rotate(0) scale(1)",
    });

    expect(
      spinGroup.querySelector(
        '[data-layer="aspects"] polyline[data-aspect="opposition"]',
      ),
    ).not.toBeNull();
    expect(
      spinGroup.querySelector(
        '[data-layer="aspects"] polyline[data-compound="yod"]',
      ),
    ).not.toBeNull();
    expect(
      spinGroup.querySelector(
        '[data-layer="eclipses"] polyline[data-eclipse="solar"]',
      ),
    ).not.toBeNull();
    expect(
      spinGroup.querySelector(
        '[data-layer="body-overlays"] [data-motion="retrograde"][data-motion-direction="counterclockwise"]',
      ),
    ).not.toBeNull();
    expect(
      spinGroup.querySelector(
        '[data-layer="body-overlays"] [data-motion="prograde"][data-motion-direction="clockwise"]',
      ),
    ).not.toBeNull();
    expect(
      spinGroup.querySelector(
        '[data-layer="body-overlays"] [data-lunar-phase="full"][data-lunar-illumination="100%"]',
      ),
    ).not.toBeNull();
    expect(
      spinGroup.querySelector(
        '[data-layer="body-overlays"] [data-synodic="brightest"]',
      ),
    ).not.toBeNull();
    expect(
      spinGroup.querySelector(
        '[data-layer="body-overlays"] [data-helios="perihelion"]',
      ),
    ).not.toBeNull();
    expect(
      spinGroup.querySelector(
        '[data-layer="body-overlays"] [data-dignity="domicile"]',
      ),
    ).not.toBeNull();
    expect(
      spinGroup.querySelector(
        '[data-layer="aspects"] image[data-symbol-kind="glyph"]',
      ),
    ).not.toBeNull();
    expect(
      spinGroup.querySelector(
        '[data-layer="eclipses"] image[data-symbol-kind="glyph"]',
      ),
    ).not.toBeNull();

    // Re-applying with moving bodies updates continuing aspects in place without replacing DOM nodes
    const originalOppLine = spinGroup.querySelector(
      '[data-layer="aspects"] polyline[data-aspect="opposition"]',
    );
    const originalEclipsesLayer = spinGroup.querySelector(
      '[data-layer="eclipses"]',
    );
    const originalOverlaysLayer = spinGroup.querySelector(
      '[data-layer="body-overlays"]',
    );

    const [oppositionAspect] = almanac.aspects;

    if (oppositionAspect === undefined) {
      throw new Error("Expected opposition aspect");
    }

    applySkyfieldAlmanacSvg(spinGroup, {
      almanac: {
        ...almanac,
        aspects: [
          oppositionAspect,
          {
            bodyASlug: "mercury",
            bodyBSlug: "venus",
            bodySlugs: ["mercury", "venus"],
            color: "#38bdf8",
            eventId: "aspect-new",
            glyph: "⚹",
            group: "major",
            name: "Sextile",
            slug: "sextile",
          },
        ],
      },
      bodies: new Map([...BODIES, ["moon", { x: 210, y: 110 }]]),
      bodyDetails: BODY_DETAILS,
      transformSuffix: "rotate(0) scale(1)",
    });

    expect(
      spinGroup.querySelector(
        '[data-layer="aspects"] polyline[data-aspect="opposition"]',
      ),
    ).toBe(originalOppLine);
    expect(
      spinGroup.querySelector(
        '[data-layer="aspects"] polyline[data-compound="yod"]',
      ),
    ).toBeNull();
    expect(
      spinGroup.querySelector(
        '[data-layer="aspects"] polyline[data-aspect="sextile"]',
      ),
    ).not.toBeNull();
    expect(spinGroup.querySelector('[data-layer="eclipses"]')).toBe(
      originalEclipsesLayer,
    );
    expect(spinGroup.querySelector('[data-layer="body-overlays"]')).toBe(
      originalOverlaysLayer,
    );

    applySkyfieldAlmanacSvg(spinGroup, {
      almanac,
      bodies: BODIES,
      bodyDetails: BODY_DETAILS,
      symbols: "emojis",
      transformSuffix: "rotate(0) scale(1)",
    });

    expect(
      spinGroup.querySelector(
        '[data-layer="aspects"] text[data-symbol-kind="emoji"]',
      ),
    ).not.toBeNull();
    expect(
      spinGroup.querySelector(
        '[data-layer="eclipses"] text[data-symbol-kind="emoji"]',
      ),
    ).not.toBeNull();

    // Updating continuing emoji aspects with and without body details keeps nodes in place and drops disappeared bodies
    const emojiOppLabel = spinGroup.querySelector<SVGElement>(
      '[data-layer="aspects"] [data-aspect-label][data-aspect="opposition"]',
    );

    applySkyfieldAlmanacSvg(spinGroup, {
      almanac,
      bodies: new Map([...BODIES, ["moon", { x: 215, y: 115 }]]),
      bodyDetails: BODY_DETAILS,
      symbols: "emojis",
      transformSuffix: "rotate(0) scale(1)",
    });
    expect(emojiOppLabel?.querySelector("text")?.textContent).toContain(
      "180.0°",
    );

    applySkyfieldAlmanacSvg(spinGroup, {
      almanac,
      bodies: new Map([...BODIES, ["moon", { x: 220, y: 120 }]]),
      bodyDetails: [],
      symbols: "emojis",
      transformSuffix: "rotate(0) scale(1)",
    });
    expect(emojiOppLabel?.querySelector("text")?.textContent).not.toContain(
      "°",
    );

    if (emojiOppLabel !== null) {
      delete emojiOppLabel.dataset["symbolSource"];
    }

    applySkyfieldAlmanacSvg(spinGroup, {
      almanac,
      bodies: new Map([...BODIES].filter(([slug]) => slug !== "venus")),
      bodyDetails: BODY_DETAILS,
      symbols: "emojis",
      transformSuffix: "rotate(0) scale(1)",
    });
    expect(emojiOppLabel?.querySelector("text")?.textContent).toBe("180.0°");
    expect(
      spinGroup.querySelector('[data-layer="aspects"] [data-compound="yod"]'),
    ).toBeNull();

    applySkyfieldAlmanacSvg(spinGroup, {
      almanac: {
        aspects: [],
        bodies: [],
        bodyEvents: new Map(),
        eclipses: [],
        signs: [],
        wheel: [],
      },
      bodies: BODIES,
      bodyDetails: BODY_DETAILS,
      transformSuffix: "rotate(0) scale(1)",
    });

    expect(spinGroup.querySelector('[data-layer="aspects"]')).toBeNull();
    expect(spinGroup.querySelector('[data-layer="eclipses"]')).toBeNull();
    expect(spinGroup.querySelector('[data-layer="body-overlays"]')).toBeNull();

    // Spin group without a bodies layer appends aspects and overlays directly
    const bareContainer = document.createElement("div");

    bareContainer.innerHTML =
      '<svg xmlns="http://www.w3.org/2000/svg"><g data-skyfield-spin=""></g></svg>';

    const bareSpin = bareContainer.querySelector<SVGElement>(
      "[data-skyfield-spin]",
    );

    if (bareSpin === null) {
      throw new Error("Missing bare spin group");
    }

    applySkyfieldAlmanacSvg(bareSpin, {
      almanac,
      bodies: BODIES,
      bodyDetails: BODY_DETAILS,
      transformSuffix: "rotate(0) scale(1)",
    });

    expect(bareSpin.querySelector('[data-layer="aspects"]')).not.toBeNull();
    expect(bareSpin.querySelector('[data-layer="eclipses"]')).not.toBeNull();
  });

  it("handles minor/specialty aspects, missing bodies, waning/quarter phases, apogee, aphelion, detriment, and synodic outlines", () => {
    const spinGroup = createSpinGroup();

    applySkyfieldAlmanacSvg(spinGroup, {
      almanac: {
        aspects: [
          {
            bodyASlug: "sun",
            bodyBSlug: "mercury",
            bodySlugs: ["sun", "mercury"],
            color: "#fb923c",
            eventId: "aspect-semi",
            glyph: "∠",
            group: "minor",
            name: "Semisquare",
            slug: "semisquare",
          },
          {
            bodyASlug: "mercury",
            bodyBSlug: "venus",
            bodySlugs: ["mercury", "venus"],
            color: "#5eead4",
            eventId: "aspect-decile",
            glyph: "⊥",
            group: "specialty",
            name: "Decile",
            slug: "decile",
          },
          {
            bodyASlug: "mars",
            bodyBSlug: "sun",
            bodySlugs: ["mars", "sun"],
            color: "#f87171",
            eventId: "aspect-missing",
            glyph: "□",
            group: "major",
            name: "Square",
            slug: "square",
          },
        ],
        bodies: ["sun", "moon", "mercury", "venus"],
        bodyEvents: new Map([
          ["mercury", []],
          [
            "missing",
            [{ eventId: "x", kind: "motion", name: "X", slug: "retrograde" }],
          ],
          [
            "moon",
            [
              {
                eventId: "ev-new-fallback",
                kind: "lunar_phase",
                name: "New Moon",
                slug: "new",
              },
              {
                eventId: "ev-wc",
                kind: "lunar_phase",
                name: "Waxing Crescent",
                slug: "waxing-crescent",
              },
              {
                eventId: "ev-qtr",
                kind: "lunar_phase",
                name: "First Quarter",
                slug: "first-quarter",
              },
              {
                eventId: "ev-wxg",
                kind: "lunar_phase",
                name: "Waxing Gibbous",
                slug: "waxing-gibbous",
              },
              {
                eventId: "ev-wg",
                kind: "lunar_phase",
                name: "Waning Gibbous",
                slug: "waning-gibbous",
              },
              {
                eventId: "ev-wnc",
                kind: "lunar_phase",
                name: "Waning Crescent",
                slug: "waning-crescent",
              },
              {
                eventId: "ev-apogee",
                kind: "lunar_apsis",
                name: "Lunar Apogee",
                slug: "apogee",
              },
            ],
          ],
          [
            "sun",
            [
              {
                eventId: "ev-aph",
                kind: "helios",
                name: "Aphelion",
                slug: "aphelion",
              },
              {
                eventId: "ev-det",
                kind: "dignity",
                name: "Detriment",
                slug: "detriment",
              },
            ],
          ],
          [
            "venus",
            [
              {
                eventId: "ev-eve",
                kind: "synodic",
                name: "Evening Closing",
                slug: "closing_evening-closing",
              },
            ],
          ],
        ]),
        eclipses: [
          {
            color: "#f87171",
            eventId: "eclipse-lunar",
            glyph: "☾",
            kind: "lunar",
            name: "Lunar Eclipse & <Penumbra>",
          },
        ],
        signs: [],
        wheel: [],
      },
      bodies: BODIES,
      bodyDetails: [],
      transformSuffix: "rotate(0) scale(1)",
    });

    expect(
      spinGroup
        .querySelector('[data-aspect="semisquare"]')
        ?.getAttribute("stroke-dasharray"),
    ).toBe("4 4");
    expect(
      spinGroup
        .querySelector('[data-aspect="decile"]')
        ?.getAttribute("stroke-dasharray"),
    ).toBe("2 3");
    expect(spinGroup.querySelector('[data-aspect="square"]')).toBeNull();
    expect(
      spinGroup.querySelector(
        '[data-lunar-phase="new"][data-lunar-illumination="0%"]',
      ),
    ).not.toBeNull();
    expect(
      spinGroup.querySelector(
        '[data-lunar-phase="waxing-crescent"] [data-lunar-lit]',
      ),
    ).not.toBeNull();
    expect(
      spinGroup.querySelector(
        '[data-lunar-phase="first-quarter"][data-lunar-illumination="50%"]',
      ),
    ).not.toBeNull();
    expect(
      spinGroup.querySelector(
        '[data-lunar-phase="waxing-gibbous"] [data-lunar-lit]',
      ),
    ).not.toBeNull();
    expect(
      spinGroup.querySelector(
        '[data-lunar-phase="waning-gibbous"] [data-lunar-lit]',
      ),
    ).not.toBeNull();
    expect(
      spinGroup.querySelector(
        '[data-lunar-phase="waning-crescent"] [data-lunar-lit]',
      ),
    ).not.toBeNull();
    expect(
      spinGroup.querySelector('[data-lunar-apsis="apogee"]'),
    ).not.toBeNull();
    expect(spinGroup.querySelector('[data-helios="aphelion"]')).not.toBeNull();
    expect(
      spinGroup.querySelector('[data-dignity="detriment"]'),
    ).not.toBeNull();
    expect(spinGroup.querySelector('[data-synodic="closing"]')).not.toBeNull();
    expect(spinGroup.querySelector('[data-eclipse="lunar"]')).not.toBeNull();

    // Re-applying replaces an existing layer in place
    applySkyfieldAlmanacSvg(spinGroup, {
      almanac: {
        aspects: [],
        bodies: ["sun", "moon"],
        bodyEvents: new Map(),
        eclipses: [
          {
            color: "#fbbf24",
            eventId: "eclipse-solar-2",
            glyph: "☀︎",
            kind: "solar",
            name: "Solar Eclipse",
          },
        ],
        signs: [],
        wheel: [],
      },
      bodies: BODIES,
      bodyDetails: BODY_DETAILS,
      transformSuffix: "rotate(0) scale(1)",
    });

    expect(spinGroup.querySelector('[data-eclipse="solar"]')).not.toBeNull();
  });

  it("moves a label clear of the shapes around its body, and back", () => {
    const spinGroup = createSpinGroup();
    const bodiesLayer = spinGroup.querySelector('[data-layer="bodies"]');

    if (bodiesLayer === null) {
      throw new Error("Missing bodies layer");
    }

    bodiesLayer.innerHTML =
      '<g data-body="venus"><circle r="4.5"/><text x="9.5">Venus</text></g>' +
      '<g data-body="mercury" data-symbol-x="9"><g data-skyfield-symbol=""><text x="25">Mercury</text></g></g>' +
      '<g data-body="moon"><circle r="5"/><text x="10">Moon</text></g>' +
      '<g data-body="sun"><circle r="6"/><text x="11">Sun</text></g>' +
      '<g data-body="ceres"><circle r="3"/><text x="8">Ceres</text></g>';

    type Shape = readonly [SkyfieldBodyEventDetail["kind"], string];
    const readShifts = (...venus: readonly Shape[]): (null | string)[] => {
      const toEvents = (entries: readonly Shape[]): SkyfieldBodyEventDetail[] =>
        entries.map(([kind, slug]) => ({
          eventId: slug,
          kind,
          name: slug,
          slug,
        }));

      applySkyfieldAlmanacSvg(spinGroup, {
        almanac: {
          aspects: [],
          bodies: [],
          bodyEvents: new Map([
            ["mercury", toEvents([["motion", "retrograde"]])],
            ["moon", toEvents([["lunar_phase", "full"]])],
            ["sun", toEvents([["helios", "perihelion"]])],
            ["venus", toEvents(venus)],
          ]),
          eclipses: [],
          signs: [],
          wheel: [],
        },
        bodies: BODIES,
        bodyDetails: BODY_DETAILS,
        transformSuffix: "",
      });
      positionBodyLabels(spinGroup);

      return [
        ...spinGroup.querySelectorAll(
          "[data-body] > text, [data-skyfield-symbol]",
        ),
      ].map((label) => label.getAttribute("transform"));
    };

    // Shapes reach 14.85 around Venus, or 19.8 with arrows, 13.6 around Mercury, 16.5 around the Moon and 18.6 around the Sun.
    expect(
      readShifts(["synodic", "conjunction_inferior-conjunction"]),
    ).toStrictEqual([
      "translate(7.4 0)",
      "translate(6.6 0)",
      "translate(8.5 0)",
      "translate(9.6 0)",
      null,
    ]);
    expect(
      readShifts(
        ["synodic", "conjunction_inferior-conjunction"],
        ["motion", "retrograde"],
      )[0],
    ).toBe("translate(12.3 0)");
    expect(readShifts(["dignity", "fall"])[0]).toBeNull();
  });
});
