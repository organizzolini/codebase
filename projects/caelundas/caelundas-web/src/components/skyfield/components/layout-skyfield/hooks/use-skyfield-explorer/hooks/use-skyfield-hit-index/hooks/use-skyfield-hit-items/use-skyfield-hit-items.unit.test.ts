import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  createSkyfieldFrame,
  createSkyfieldScene,
  createSkyfieldStar,
  createSkyfieldView,
} from "../../../../../../../../../../../testing/browser/skyfield-scene";

import { useSkyfieldHitItems } from "./use-skyfield-hit-items";

import type {
  SkyfieldScene,
  SkyfieldSceneBody,
} from "../../../../../../../skyfield-canvas/skyfield-canvas.types";

const { findConstellation, listSkyfieldHitItems } = renderHook(() =>
  useSkyfieldHitItems(),
).result.current;

const ORION = {
  designation: "Ori",
  edgeCount: 1,
  isZodiac: false,
  name: "Orion",
  starCount: 0,
  stars: [],
};

const OPTIONS = { constellations: [ORION], lines: true };

/** A body on the equator. */
function body(slug: string, hours: number): SkyfieldSceneBody {
  return {
    color: "#ffffff",
    name: slug,
    point: [hours, 0] as const,
    radius: 7,
    slug,
  };
}

/** The Sun, the Moon and Mars, with one aspect and one eclipse. */
function createChordScene(): SkyfieldScene {
  return createSkyfieldScene(
    {},
    {
      almanac: {
        aspects: [
          {
            bodyASlug: "sun",
            bodyBSlug: "mars",
            bodySlugs: ["sun", "mars"],
            color: "#000001",
            eventId: "event-1",
            glyph: "□",
            group: "major",
            name: "Square",
            slug: "square",
          },
          {
            bodyASlug: "sun",
            bodyBSlug: "pluto",
            bodySlugs: ["sun", "pluto"],
            color: "#000001",
            eventId: "event-2",
            glyph: "□",
            group: "major",
            name: "Square",
            slug: "square",
          },
        ],
        bodies: [],
        bodyEvents: new Map(),
        eclipses: [
          {
            color: "#000002",
            eventId: "event-3",
            glyph: "☀",
            kind: "solar",
            name: "☀️ Total Solar Eclipse",
          },
        ],
        signs: [],
        wheel: [],
      },
      bodies: [body("sun", 0), body("mars", 6), body("moon", 12)],
    },
  );
}

describe(useSkyfieldHitItems, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useSkyfieldHitItems());

    expect(result.current).toStrictEqual({
      findConstellation: expect.any(Function) as unknown,
      listSkyfieldHitItems: expect.any(Function) as unknown,
    });
  });

  describe("listSkyfieldHitItems", () => {
    it("lists bodies where they stand", () => {
      const scene = createSkyfieldScene({}, { bodies: [body("mars", 6)] });

      expect(
        listSkyfieldHitItems(createSkyfieldView(scene), [], OPTIONS),
      ).toStrictEqual([
        { kind: "body", point: { x: 500, y: 300 }, slug: "mars" },
      ]);
    });

    it("lists the boxes the renderer measured", () => {
      const labels = [
        { box: { bottom: 5, left: 0, right: 10, top: 0 }, key: "sign:aries" },
      ];

      expect(
        listSkyfieldHitItems(createSkyfieldView(), labels, OPTIONS),
      ).toStrictEqual(labels);
    });

    it("lists the stars on the screen with their rows", () => {
      const near = createSkyfieldStar();
      const scene = createSkyfieldScene({
        stars: [near, createSkyfieldStar({ declinationDegrees: -44 })],
      });
      const items = listSkyfieldHitItems(
        createSkyfieldView(scene, createSkyfieldFrame({ scale: 200 })),
        [],
        OPTIONS,
      );

      expect(items).toStrictEqual([
        {
          kind: "star",
          point: { x: 400, y: expect.closeTo(100) as number },
          star: near,
        },
      ]);
    });

    it("lists aspect and eclipse chords with what their cards show", () => {
      const items = listSkyfieldHitItems(
        createSkyfieldView(createChordScene()),
        [],
        OPTIONS,
      );
      const chords = items.slice(3);

      expect(chords).toStrictEqual([
        {
          aspect: {
            actualAngleDegrees: 90,
            aspectGlyph: "□",
            aspectName: "Square",
            aspectSlug: "square",
            bodyASlug: "sun",
            bodyBSlug: "mars",
            compoundSlug: undefined,
            eventId: "event-1",
          },
          bodySlugs: ["sun", "mars"],
          end: { x: 500, y: 300 },
          kind: "aspect",
          start: { x: 400, y: 200 },
        },
        {
          aspect: {
            actualAngleDegrees: 0,
            aspectGlyph: "☀",
            aspectName: "☀️ Total Solar Eclipse",
            aspectSlug: "solar",
            bodyASlug: "sun",
            bodyBSlug: "moon",
            compoundSlug: undefined,
            eventId: "event-3",
          },
          bodySlugs: ["sun", "moon"],
          end: { x: 400, y: 400 },
          kind: "eclipse",
          start: { x: 400, y: 200 },
        },
      ]);
    });

    it("lists both parts of a chord cut at the map's edge", () => {
      const view = createSkyfieldView(
        {
          ...createChordScene(),
          bodies: [body("sun", 23), body("mars", 3), body("moon", 3)],
        },
        createSkyfieldFrame({ projection: "equirectangular" }),
      );
      const chords = listSkyfieldHitItems(view, [], OPTIONS).slice(3);

      expect(chords).toHaveLength(4);
      expect(chords).toMatchObject(
        [...view.aspects, ...view.eclipses].flatMap(({ runs }) =>
          runs.map(([start, end]) => ({ end, start })),
        ),
      );
    });

    it("lists one item a figure, its segments split where they leave the sky", () => {
      const scene = createSkyfieldScene({
        constellationSegments: [
          {
            designation: "Ori",
            points: [
              [0, 0],
              [6, 0],
              [9, -80],
              [12, 0],
              [18, 0],
            ],
          },
          {
            designation: "Lyr",
            points: [
              [0, 0],
              [6, 0],
            ],
          },
          {
            designation: "Ori",
            points: [
              [12, 0],
              [18, 0],
            ],
          },
          { designation: "Gone", points: [[0, 0]] },
        ],
      });
      const items = listSkyfieldHitItems(
        createSkyfieldView(scene),
        [],
        OPTIONS,
      );

      expect(items).toMatchObject([
        { designation: "Ori", name: "Orion" },
        { designation: "Lyr", name: "Lyr" },
      ]);
      expect(items[0]).toHaveProperty("polylines.length", 3);
    });

    it("lists no figure while the lines are hidden", () => {
      const scene = createSkyfieldScene({
        constellationSegments: [
          {
            designation: "Ori",
            points: [
              [0, 0],
              [6, 0],
            ],
          },
        ],
      });

      expect(
        listSkyfieldHitItems(createSkyfieldView(scene), [], {
          ...OPTIONS,
          lines: false,
        }),
      ).toStrictEqual([]);
    });
  });

  describe(findConstellation, () => {
    it.each(["Ori", "Orion"])(
      "finds the constellation a figure names %s",
      (key) => {
        expect(findConstellation([ORION], key)).toBe(ORION);
      },
    );

    it("finds nothing for a name the details lack", () => {
      expect(findConstellation([ORION], "Lyra")).toBeUndefined();
    });
  });
});
