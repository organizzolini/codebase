import { describe, expect, it } from "vitest";

import {
  findConstellation,
  findNearestBody,
  findNearestConstellation,
  findNearestStar,
} from "./skyfield-hit.utilities";

import type { SkyfieldSpinHit } from "./use-skyfield-hover.types";

const ORION = {
  designation: "Ori",
  edgeCount: 1,
  isZodiac: false,
  name: "Orion",
  starCount: 0,
  stars: [],
};

/** A plotted body some pixels right of the pointer. */
function body(slug: string, away: number): string {
  return `<g data-body="${slug}" data-x="${String(100 + away)}" data-y="100"></g>`;
}

/** A figure's line some pixels below the pointer. */
function figure(key: string, away: number): string {
  const y = String(100 + away);

  return `<g data-constellation="${key}"><polyline points="80,${y} 120,${y}"></polyline></g>`;
}

/** A hit at (100, 100) over a sky drawn one plane unit to a pixel. */
function hitSky(markup: string): SkyfieldSpinHit {
  const spinGroup = document.createElementNS("http://www.w3.org/2000/svg", "g");

  spinGroup.innerHTML = markup;

  return {
    localX: 100,
    localY: 100,
    matrix: { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 } as DOMMatrix,
    screenScale: 1,
    spinGroup,
    x: 100,
    y: 100,
  };
}

/** A catalog star some pixels right of the pointer. */
function star(hipparcosNumber: number, away: number): string {
  return `<circle data-star="${String(hipparcosNumber)}|1|1|1|0" cx="${String(100 + away)}" cy="100"></circle>`;
}

/** What each hover search finds, as the slug, number or designation drawn. */
const SEARCHES = [
  {
    draw: body,
    find: (hit: SkyfieldSpinHit) =>
      findNearestBody(hit, {
        bodies: ["mars", "venus"].map((slug) => ({ slug }) as never),
        constellations: [],
        namedStars: [],
      })?.slug,
    keys: ["mars", "venus"],
    kind: "body",
  },
  {
    draw: (key: string, away: number) => star(Number(key), away),
    find: (hit: SkyfieldSpinHit) =>
      findNearestStar(
        hit,
        { bodies: [], constellations: [], namedStars: [] },
        true,
      )?.hipparcosNumber.toString(),
    keys: ["11", "22"],
    kind: "star",
  },
  {
    draw: figure,
    find: (hit: SkyfieldSpinHit) =>
      findNearestConstellation(
        hit,
        {
          bodies: [],
          constellations: [ORION, { ...ORION, designation: "Lyr" }],
          namedStars: [],
        },
        true,
      )?.designation,
    keys: ["Ori", "Lyr"],
    kind: "constellation",
  },
] as const;

describe("the hover searches", () => {
  describe.each(SEARCHES)("for a $kind", (search) => {
    const [under, over] = search.keys;

    it.each([0, 0.3])(
      "takes the one drawn on top when it is no more than half a pixel farther, %s",
      (farther) => {
        const markup = search.draw(under, 2) + search.draw(over, 2 + farther);

        expect(search.find(hitSky(markup))).toBe(over);
      },
    );

    it("takes the nearer one when the one on top is clearly farther", () => {
      const markup = search.draw(under, 1) + search.draw(over, 3);

      expect(search.find(hitSky(markup))).toBe(under);
    });
  });

  describe("finding a constellation by name", () => {
    it.each(["Ori", "Orion"])(
      "finds the constellation a figure names %s",
      (key) => {
        expect(
          findConstellation(
            { bodies: [], constellations: [ORION], namedStars: [] },
            key,
          ),
        ).toBe(ORION);
      },
    );

    it("finds nothing for a name the details lack", () => {
      expect(
        findConstellation(
          { bodies: [], constellations: [ORION], namedStars: [] },
          "Lyra",
        ),
      ).toBeUndefined();
    });
  });
});
