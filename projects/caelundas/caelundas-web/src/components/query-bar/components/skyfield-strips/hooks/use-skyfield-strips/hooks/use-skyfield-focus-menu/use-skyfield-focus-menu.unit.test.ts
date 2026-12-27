import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { parseSkyfieldTarget } from "../../../../../../../skyfield/hooks/use-skyfield-target/skyfield-target.utilities";
import {
  EMPTY_SKYFIELD_ALMANAC,
  EMPTY_SKYFIELD_DETAILS,
} from "../../../../../../../skyfield/hooks/use-skyfield/skyfield.constants";

import { useSkyfieldFocusMenu } from "./use-skyfield-focus-menu";

import type {
  SkyfieldAlmanacAspect,
  SkyfieldDetailsSnapshot,
} from "../../../../../../../skyfield/hooks/use-skyfield/skyfield.types";
import type { UseSkyfieldFocusMenuParameters } from "./use-skyfield-focus-menu.types";
import type { QueryMenuNode } from "@codebase/presentation";

/** A plotted body of the loaded details. */
function body(slug: string): SkyfieldDetailsSnapshot["bodies"][number] {
  return {
    color: "#fff",
    declinationDegrees: 0,
    eclipticLongitudeDegrees: 0,
    glyph: "☉",
    name: slug,
    radius: 7,
    rightAscensionHours: 0,
    signDegrees: 4,
    signName: "Aries",
    slug,
  };
}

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

/** A listed constellation, with one star unless it has no figure. */
function constellation(
  name: string,
  designation: string,
  starCount = 1,
): SkyfieldDetailsSnapshot["constellations"][number] {
  const star = {
    colorIndex: 0,
    declinationDegrees: 28,
    hipparcosNumber: 677,
    magnitude: 2,
    rightAscensionHours: 0.1,
  };

  return {
    designation,
    edgeCount: starCount,
    isZodiac: false,
    name,
    starCount,
    stars: starCount === 0 ? [] : [star],
  };
}

/** The menu for what is focused. */
function menu(
  focus?: string,
  overrides: Readonly<{
    almanac?: UseSkyfieldFocusMenuParameters["almanac"];
    details?: SkyfieldDetailsSnapshot;
  }> = {},
): QueryMenuNode[] {
  const { almanac = EMPTY_SKYFIELD_ALMANAC, details = EMPTY_SKYFIELD_DETAILS } =
    overrides;
  const parameters = {
    almanac,
    lines: true,
    loaded: details,
    target: parseSkyfieldTarget(focus),
  };

  return renderHook(() => useSkyfieldFocusMenu(parameters)).result.current
    .items;
}

/** Every row below a branch, nested ones too. */
function rows(items: readonly QueryMenuNode[], label: string): QueryMenuNode[] {
  const flatten = (node: QueryMenuNode): QueryMenuNode[] =>
    node.children === undefined
      ? [node]
      : node.children.flatMap((child) => flatten(child));

  return items
    .filter((item) => item.label === label)
    .flatMap((item) => flatten(item));
}

/** A loaded sky: all listed, only Lyra's figure drawn. */
const LYRA: SkyfieldDetailsSnapshot = {
  bodies: ["sun", "venus", "north_lunar_node", "lunar_apogee"].map((slug) =>
    body(slug),
  ),
  constellations: [
    constellation("Lyra", "Lyr"),
    constellation("Orion", "Ori"),
    constellation("Antlia", "Ant", 0),
  ],
  drawnConstellations: new Set(["lyra"]),
  drawnStars: new Set([677]),
  namedStars: [
    {
      declinationDegrees: -16.72,
      hipparcosNumber: 32_349,
      name: "Sirius",
      rightAscensionHours: 6.752,
    },
  ],
};

describe(useSkyfieldFocusMenu, () => {
  it("returns its result", () => {
    const parameters = {
      almanac: EMPTY_SKYFIELD_ALMANAC,
      lines: false,
      loaded: LYRA,
      target: undefined,
    };
    const { rerender, result } = renderHook(() =>
      useSkyfieldFocusMenu(parameters),
    );
    const { items } = result.current;

    rerender();

    // No figure is drawn while the lines are off.
    expect(result.current).toStrictEqual({
      details: { ...LYRA, drawnConstellations: new Set() },
      items,
    });
    expect(items[0]?.value).toBe("sky:whole");
    expect(result.current.items).toBe(items);
  });

  describe("buildSkyfieldFocusMenu", () => {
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

    it("offers each row under its link value", () => {
      const items = menu(undefined, { details: LYRA });
      const values = (label: string): string[] =>
        rows(items, label).map((row) => row.value);

      expect(values("Whole sky")).toStrictEqual(["sky:whole"]);
      expect(values("Bodies")).toContain("body:mars");
      expect(values("Signs")).toContain("sign:leo");
      expect(values("Constellations")).toContain("constellation:lyra");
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
        rows(items, "Aspects").map((row) => [row.label, row.value, row.note]),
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
        rows(menu("aspect:trine:mars:venus"), "Aspects").map(
          (row) => row.value,
        ),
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
      const details = { ...LYRA, bodies: [body("sun")] };
      const almanac = { ...EMPTY_SKYFIELD_ALMANAC, bodies: ["sun"] };
      const find = (
        focus: string,
        value: string,
      ): QueryMenuNode | undefined => {
        const items = menu(focus, { almanac, details });

        return items
          .flatMap((item) => rows(items, item.label))
          .find((row) => row.value === value);
      };

      expect(find("body:mars", "body:mars")?.disabled).toBe(false);
      expect(find("body:mars", "body:venus")?.disabled).toBe(true);
      expect(find("constellation:orion", "constellation:orion")?.disabled).toBe(
        false,
      );
      expect(find("body:mars", "constellation:antlia")).toBeUndefined();
      expect(
        find("constellation:antlia", "constellation:antlia")?.disabled,
      ).toBe(false);
      expect(find("star:32349", "star:32349")?.disabled).toBe(false);
    });

    it("lists a hidden body, constellation or star disabled, saying why", () => {
      const almanac = { ...EMPTY_SKYFIELD_ALMANAC, bodies: ["sun", "ceres"] };
      const items = menu(undefined, { almanac, details: LYRA });
      const row = (value: string): QueryMenuNode | undefined =>
        items
          .flatMap((item) => rows(items, item.label))
          .find((entry) => entry.value === value);
      const filtered = "Hidden by Filter — enable in Filter to focus.";

      expect(row("body:mars")).toMatchObject({
        disabled: true,
        note: filtered,
      });
      expect(row("body:ceres")).toMatchObject({
        disabled: true,
        note: "Not drawn in this sky.",
      });
      expect(row("body:sun")).toMatchObject({
        note: "4° Aries · center in view",
      });
      expect(row("body:sun")).not.toHaveProperty("disabled", true);
      expect(row("constellation:orion")).toMatchObject({
        disabled: true,
        note: "Not drawn — check Constellations in Display.",
      });
      expect(row("constellation:antlia")).toBeUndefined();
      expect(row("constellation:lyra")).toMatchObject({
        disabled: false,
        note: "Lyr · 1 stars · center in view",
      });
      expect(row("star:32349")).toMatchObject({
        disabled: true,
        note: "Not drawn — check Stars in Display.",
      });

      const drawn = menu(undefined, {
        details: {
          ...LYRA,
          drawnConstellations: new Set(),
          drawnStars: new Set([32_349]),
        },
      });
      const sirius = rows(drawn, "Stars").find(
        (entry) => entry.value === "star:32349",
      );

      expect(sirius).not.toHaveProperty("note");
      expect(sirius).not.toHaveProperty("disabled", true);
    });
  });
});
