import { describe, expect, it } from "vitest";

import { parseSkyfieldTarget } from "../../../../../../../calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-target/skyfield-target.utilities";
import {
  EMPTY_SKYFIELD_ALMANAC,
  EMPTY_SKYFIELD_DETAILS,
} from "../../../../../../../calendar-frame/components/skyfield-backdrop/hooks/use-skyfield/skyfield.constants";

import { buildSkyfieldFocusMenu } from "./skyfield-focus-menu.utilities";

import type {
  SkyfieldAlmanacAspect,
  SkyfieldDetailsSnapshot,
} from "../../../../../../../calendar-frame/components/skyfield-backdrop/hooks/use-skyfield/skyfield.types";
import type { CascaderNode } from "@codebase/presentation";

/** One chord of the almanac. */
function chord(
  bodySlugs: readonly string[],
  overrides: Partial<SkyfieldAlmanacAspect> = {},
): SkyfieldAlmanacAspect {
  return {
    bodyASlug: bodySlugs[0] ?? "",
    bodyBSlug: bodySlugs[1] ?? "",
    bodySlugs,
    color: "#fff",
    eventId: "event",
    glyph: "△",
    group: "major",
    name: "Aspect",
    slug: "trine",
    ...overrides,
  };
}

/** The menu for what is focused. */
function menu(
  focus?: string,
  overrides: Partial<Parameters<typeof buildSkyfieldFocusMenu>[0]> = {},
): CascaderNode[] {
  return buildSkyfieldFocusMenu({
    almanac: EMPTY_SKYFIELD_ALMANAC,
    details: EMPTY_SKYFIELD_DETAILS,
    target: parseSkyfieldTarget(focus),
    ...overrides,
  });
}

/** Every row below a branch, nested ones too. */
function rows(items: readonly CascaderNode[], label: string): CascaderNode[] {
  const flatten = (node: CascaderNode): CascaderNode[] =>
    node.children === undefined
      ? [node]
      : node.children.flatMap((child) => flatten(child));

  return items
    .filter((item) => item.label === label)
    .flatMap((item) => flatten(item));
}

/** A constellation with one star, and one named star outside it. */
const LYRA: SkyfieldDetailsSnapshot = {
  bodies: [],
  constellations: [
    {
      designation: "Lyr",
      edgeCount: 1,
      isZodiac: false,
      name: "Lyra",
      starCount: 1,
      stars: [
        {
          colorIndex: 0,
          declinationDegrees: 28,
          hipparcosNumber: 677,
          magnitude: 2,
          rightAscensionHours: 0.1,
        },
      ],
    },
  ],
  namedStars: [
    {
      declinationDegrees: -16.72,
      hipparcosNumber: 32_349,
      name: "Sirius",
      rightAscensionHours: 6.752,
    },
  ],
};

describe(buildSkyfieldFocusMenu, () => {
  it("orders the branches, leaving out empty stars, aspects and eclipses", () => {
    const labels = (details?: SkyfieldDetailsSnapshot): string[] =>
      menu(undefined, details && { details }).map((item) => item.label);

    expect(labels()).toStrictEqual([
      "Whole sky",
      "Bodies",
      "Signs",
      "Constellations",
      "Seasons",
    ]);
    expect(labels(LYRA)).toStrictEqual([
      "Whole sky",
      "Bodies",
      "Signs",
      "Constellations",
      "Stars",
      "Seasons",
    ]);
  });

  it("offers each row under its link value, as a radio", () => {
    const items = menu(undefined, { details: LYRA });
    const values = (label: string): string[] =>
      rows(items, label).map((row) => row.value);

    expect(values("Whole sky")).toStrictEqual(["sky:whole"]);
    expect(values("Bodies")).toContain("body:mars");
    expect(values("Signs")).toContain("sign:leo");
    expect(values("Constellations")).toStrictEqual(["constellation:lyra"]);
    expect(values("Stars")).toStrictEqual(["star:32349"]);
    expect(values("Seasons")).toStrictEqual([
      "season:spring",
      "season:summer",
      "season:autumn",
      "season:winter",
      "division:spring",
      "division:beltane",
      "division:summer",
      "division:lammas",
      "division:autumn",
      "division:samhain",
      "division:winter",
      "division:imbolc",
      "apsis:perihelion",
      "apsis:aphelion",
    ]);
    expect(
      items
        .flatMap((item) => rows(items, item.label))
        .every((row) => row.radio === true),
    ).toBe(true);
  });

  it("lists each aspect and eclipse the almanac holds once, a pattern naming its bodies", () => {
    const trine = ["venus", "mars"];
    const grand = ["mars", "venus", "jupiter"];
    const pattern = { compoundSlug: "grand_trine", slug: "grand_trine" };
    const items = menu(undefined, {
      almanac: {
        ...EMPTY_SKYFIELD_ALMANAC,
        aspects: [
          chord(trine),
          chord(["moon", "sun"]),
          chord(grand, { ...pattern, bodyBSlug: "venus" }),
          chord(grand, { ...pattern, bodyBSlug: "jupiter" }),
          chord(grand, { ...pattern, bodyBSlug: "mars" }),
          chord(["moon", "sun"], { slug: "unknown" }),
        ],
        eclipses: [
          {
            color: "#fff",
            eventId: "eclipse",
            glyph: "☾",
            kind: "lunar",
            name: "Total Lunar Eclipse",
          },
        ],
      },
    });

    expect(
      rows(items, "Aspects").map((row) => [
        row.label,
        row.value,
        row.description,
      ]),
    ).toStrictEqual([
      ["Mars trine Venus", "aspect:trine:mars:venus", undefined],
      ["Moon trine Sun", "aspect:trine:moon:sun", undefined],
      [
        "Grand Trine",
        "aspect:grand_trine:jupiter:mars:venus",
        "Jupiter, Mars, Venus",
      ],
    ]);
    expect(rows(items, "Eclipses").map((row) => row.value)).toStrictEqual([
      "eclipse:lunar",
    ]);
  });

  it("keeps the focused aspect and eclipse after they end", () => {
    expect(
      rows(menu("aspect:trine:mars:venus"), "Aspects").map((row) => row.value),
    ).toStrictEqual(["aspect:trine:mars:venus"]);
    expect(
      rows(menu("eclipse:solar"), "Eclipses").map((row) => row.value),
    ).toStrictEqual(["eclipse:solar"]);
  });

  it("lists an unnamed star only while it is focused", () => {
    const labels = (focus?: string): string[] =>
      rows(menu(focus, { details: LYRA }), "Stars").map((row) => row.label);

    expect(labels()).toStrictEqual(["Sirius"]);
    expect(labels("star:12345")).toStrictEqual(["HIP 12345", "Sirius"]);
    expect(labels("star:32349")).toStrictEqual(labels());
  });

  it("keeps the focused row open to a pick when the filter or the figures leave it out", () => {
    const details: SkyfieldDetailsSnapshot = {
      ...LYRA,
      bodies: [
        {
          color: "#fff",
          declinationDegrees: 0,
          eclipticLongitudeDegrees: 0,
          glyph: "☉",
          name: "Sun",
          radius: 7,
          rightAscensionHours: 0,
          signDegrees: 4,
          signName: "Aries",
          slug: "sun",
        },
      ],
    };
    const find = (focus: string, value: string): CascaderNode | undefined => {
      const items = menu(focus, { details });

      return items
        .flatMap((item) => rows(items, item.label))
        .find((row) => row.value === value);
    };

    expect(find("body:mars", "body:mars")?.disabled).toBe(false);
    expect(find("body:mars", "body:venus")?.disabled).toBe(true);
    expect(find("constellation:orion", "constellation:orion")?.disabled).toBe(
      false,
    );
    expect(find("body:mars", "constellation:orion")).toBeUndefined();
  });
});
