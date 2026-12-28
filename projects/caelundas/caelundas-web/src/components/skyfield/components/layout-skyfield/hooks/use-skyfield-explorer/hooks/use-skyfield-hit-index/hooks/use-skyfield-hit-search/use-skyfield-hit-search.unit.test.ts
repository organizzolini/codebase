import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useSkyfieldHitSearch } from "./use-skyfield-hit-search";

import type { SkyfieldTarget } from "../../../../../../../../hooks/use-skyfield-target/use-skyfield-target.types";
import type { SkyfieldHitItem } from "../../use-skyfield-hit-index.types";

const {
  buildSkyfieldHitIndex,
  findSkyfieldHit,
  pickNearest,
  readSkyfieldHitHighlight,
  readSkyfieldHitTarget,
} = renderHook(() => useSkyfieldHitSearch()).result.current;

/** A body at a screen point. */
function body(slug: string, x: number, y = 100): SkyfieldHitItem {
  return { kind: "body", point: { x, y }, slug };
}

/** An aspect or eclipse chord from x 80 to 120. */
function chord(
  kind: "aspect" | "eclipse",
  y = 100,
  slug = kind === "aspect" ? "trine" : "solar",
): SkyfieldHitItem {
  return {
    aspect: {
      actualAngleDegrees: 120,
      aspectGlyph: "△",
      aspectName: slug,
      aspectSlug: slug,
      bodyASlug: "venus",
      bodyBSlug: "mars",
    },
    bodySlugs: ["venus", "mars"],
    end: { x: 120, y },
    kind,
    start: { x: 80, y },
  };
}

/** A figure of one straight line. */
function figure(y: number, name = "Orion"): SkyfieldHitItem {
  return {
    designation: "Ori",
    kind: "constellation",
    name,
    polylines: [
      [
        { x: 80, y },
        { x: 100, y },
        { x: 120, y },
      ],
    ],
  };
}

/** What a pointer at a point hits, as the target a click would focus. */
function hit(
  items: readonly SkyfieldHitItem[],
  x: number,
  y: number,
): SkyfieldTarget | undefined {
  const found = findSkyfieldHit(buildSkyfieldHitIndex(items, 36), { x, y }, 18);

  return found && readSkyfieldHitTarget(found);
}

/** A sign label boxed 20 by 10 about a point. */
function label(x: number, y: number, key = "sign:leo"): SkyfieldHitItem {
  return {
    box: { bottom: y + 5, left: x - 10, right: x + 10, top: y - 5 },
    key,
  };
}

/** A star at a screen point. */
function star(
  { hipparcosNumber = 32_349, magnitude = 1, name = null as null | string },
  x = 100,
  y = 100,
): SkyfieldHitItem {
  return {
    kind: "star",
    point: { x, y },
    star: {
      color: "#ffffff",
      colorIndex: 0,
      declinationDegrees: 0,
      hipparcosNumber,
      magnitude,
      name,
      rightAscensionHours: 0,
    },
  };
}

describe(useSkyfieldHitSearch, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useSkyfieldHitSearch());

    expect(result.current).toStrictEqual({
      buildSkyfieldHitIndex: expect.any(Function) as unknown,
      findSkyfieldHit: expect.any(Function) as unknown,
      pickNearest: expect.any(Function) as unknown,
      readSkyfieldHitHighlight: expect.any(Function) as unknown,
      readSkyfieldHitTarget: expect.any(Function) as unknown,
    });
  });

  describe(findSkyfieldHit, () => {
    it("finds nothing in an empty sky", () => {
      expect(hit([], 100, 100)).toBeUndefined();
    });

    it("finds a body within 18 pixels, across the grid's cells", () => {
      expect(hit([body("mars", 100)], 117, 100)).toStrictEqual({
        kind: "body",
        slug: "mars",
      });
      expect(hit([body("mars", 100)], 119, 100)).toBeUndefined();
      expect(hit([body("mars", 71)], 73, 73)).toBeUndefined();
      expect(hit([body("mars", 71, 71)], 73, 73)?.kind).toBe("body");
    });

    it("takes no farther than the radius asked", () => {
      const index = buildSkyfieldHitIndex([body("mars", 100)], 36);

      expect(findSkyfieldHit(index, { x: 110, y: 100 }, 9)).toBeUndefined();
      expect(findSkyfieldHit(index, { x: 110, y: 100 }, 10)).toMatchObject({
        kind: "body",
      });
    });

    it.each([
      ["sign:leo", { kind: "sign", slug: "leo" }],
      ["division:beltane", { kind: "division", slug: "beltane" }],
      ["season:spring", { kind: "season", slug: "spring" }],
      ["apsis:aphelion", { kind: "apsis", slug: "aphelion" }],
    ])("finds the %s label within 4 pixels of its box", (key, target) => {
      const items = [label(100, 100, key)];

      expect(hit(items, 100, 100)).toStrictEqual(target);
      expect(hit(items, 114, 100)).toStrictEqual(target);
      expect(hit(items, 100, 109)).toStrictEqual(target);
      expect(hit(items, 115, 100)).toBeUndefined();
    });

    it("finds a named or bright star within 10 pixels and any other within 4", () => {
      expect(hit([star({ magnitude: 2.9 })], 110, 100)).toStrictEqual({
        hipparcosNumber: 32_349,
        kind: "star",
      });
      expect(hit([star({ magnitude: 2.9 })], 111, 100)).toBeUndefined();
      expect(hit([star({ magnitude: 3 })], 104, 100)?.kind).toBe("star");
      expect(hit([star({ magnitude: 3 })], 105, 100)).toBeUndefined();
      expect(
        hit([star({ magnitude: 6, name: "Celaeno" })], 110, 100)?.kind,
      ).toBe("star");
    });

    it("finds an aspect or eclipse line by the distance to its segment", () => {
      expect(hit([chord("aspect")], 100, 112)).toStrictEqual({
        bodySlugs: ["mars", "venus"],
        kind: "aspect",
        slug: "trine",
      });
      expect(hit([chord("aspect")], 100, 113)).toBeUndefined();
      // Past the end, the distance is to the end itself.
      expect(hit([chord("aspect")], 131, 100)?.kind).toBe("aspect");
      expect(hit([chord("aspect")], 133, 100)).toBeUndefined();
      expect(hit([chord("eclipse")], 100, 110)).toStrictEqual({
        kind: "eclipse",
        slug: "solar",
      });
    });

    it("finds a constellation line within 16 pixels", () => {
      expect(hit([figure(100)], 90, 116)).toStrictEqual({
        kind: "constellation",
        slug: "orion",
      });
      expect(hit([figure(100)], 90, 117)).toBeUndefined();
    });

    it.each([
      ["a body over a label", [label(100, 100), body("mars", 114)], "body"],
      ["a label over a star", [star({}), label(100, 108)], "sign"],
      ["a star over an aspect", [chord("aspect"), star({}, 100, 109)], "star"],
      [
        "an aspect over a constellation",
        [figure(100), chord("aspect", 111)],
        "aspect",
      ],
      ["a body over a star", [star({}), body("mars", 115)], "body"],
    ])("gives the pointer to %s", (_name, items, kind) => {
      expect(hit(items, 100, 100)?.kind).toBe(kind);
    });

    it("takes the one drawn later where two tie, and the nearer one otherwise", () => {
      expect(
        hit([body("mars", 102), body("venus", 102.3)], 100, 100),
      ).toStrictEqual({
        kind: "body",
        slug: "venus",
      });
      expect(
        hit([body("mars", 101), body("venus", 103)], 100, 100),
      ).toStrictEqual({
        kind: "body",
        slug: "mars",
      });
      // Across cells, the draw order still holds.
      expect(
        hit([body("mars", 108, 100), body("venus", 107.9, 100)], 108, 100),
      ).toStrictEqual({
        kind: "body",
        slug: "venus",
      });
    });

    it("takes the eclipse lying along an aspect", () => {
      expect(hit([chord("aspect"), chord("eclipse")], 100, 103)?.kind).toBe(
        "eclipse",
      );
    });

    it.each([
      [
        [
          star({ hipparcosNumber: 1, magnitude: 1 }),
          star({ hipparcosNumber: 2, magnitude: 5 }),
        ],
      ],
      [
        [
          star({ hipparcosNumber: 2, magnitude: 5 }),
          star({ hipparcosNumber: 1, magnitude: 1 }),
        ],
      ],
    ])("takes the brighter of two stars that tie", (items) => {
      expect(hit(items, 100, 100)).toStrictEqual({
        hipparcosNumber: 1,
        kind: "star",
      });
    });

    it("passes over what names no target for the next thing", () => {
      const compound = {
        ...chord("aspect", 100, "grand_trine"),
        aspect: {
          actualAngleDegrees: 120,
          aspectGlyph: "✦",
          aspectName: "Grand Trine",
          aspectSlug: "grand_trine",
          bodyASlug: "venus",
          bodyBSlug: "mars",
          compoundSlug: "grand_trine",
        },
      } as SkyfieldHitItem;

      expect(
        hit(
          [
            body("vulcan", 100),
            star({ hipparcosNumber: 0 }),
            compound,
            figure(100, "Ursa Major"),
          ],
          100,
          100,
        ),
      ).toStrictEqual({ kind: "constellation", slug: "ursa_major" });
    });

    it("takes a compound pattern's every body", () => {
      const edge = chord("aspect", 100, "grand_trine");

      expect(
        readSkyfieldHitTarget({
          ...edge,
          aspect: {
            actualAngleDegrees: 120,
            aspectGlyph: "✦",
            aspectName: "Grand Trine",
            aspectSlug: "grand_trine",
            bodyASlug: "venus",
            bodyBSlug: "mars",
            compoundSlug: "grand_trine",
          },
          bodySlugs: ["venus", "mars", "jupiter"],
        } as SkyfieldHitItem),
      ).toStrictEqual({
        bodySlugs: ["jupiter", "mars", "venus"],
        kind: "aspect",
        slug: "grand_trine",
      });
    });
  });

  describe(readSkyfieldHitHighlight, () => {
    it("names the aspect or figure the renderer brightens, and nothing else", () => {
      expect(readSkyfieldHitHighlight(chord("aspect"))).toBe(
        "aspect:trine:venus:mars",
      );
      expect(readSkyfieldHitHighlight(figure(100))).toBe("constellation:Ori");
      // The sky has never brightened a hovered eclipse.
      expect(readSkyfieldHitHighlight(chord("eclipse"))).toBeUndefined();
      expect(readSkyfieldHitHighlight(body("mars", 100))).toBeUndefined();
    });
  });

  describe(pickNearest, () => {
    it.each([2, 2.3])(
      "takes the one drawn on top when it is no more than half a pixel farther, at %s",
      (distance) => {
        const candidates = [
          { distance: 2, found: "under" },
          { distance, found: "over" },
        ];

        expect(pickNearest(candidates, 0.5)).toBe("over");
      },
    );

    it("takes the nearer one when the one on top is clearly farther", () => {
      const candidates = [
        { distance: 1, found: "under" },
        { distance: 3, found: "over" },
      ];

      expect(pickNearest(candidates, 0.5)).toBe("under");
    });
  });
});
