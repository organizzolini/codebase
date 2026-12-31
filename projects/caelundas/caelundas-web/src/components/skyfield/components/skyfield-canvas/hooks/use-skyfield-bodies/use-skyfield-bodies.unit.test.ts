import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  createSkyfieldFrame,
  createSkyfieldOptions,
  createSkyfieldScene,
  createSkyfieldView,
  paintShapes,
} from "../../../../../../../testing/browser/skyfield-scene";
import { URL_BY_FILE } from "../../../../../calendar-page/components/index-calendar/components/event-glyphs/hooks/use-event-icons/use-event-icons.constants";

import { useSkyfieldBodies } from "./use-skyfield-bodies";

import type { SkyfieldShape } from "../use-skyfield-shapes/use-skyfield-shapes.types";
import type { SkyfieldView } from "../use-skyfield-view/use-skyfield-view.types";
import type { UseSkyfieldBodiesProperties } from "./use-skyfield-bodies.types";

const mars = {
  color: "#ff0000",
  name: "Mars",
  point: [0, 0] as const,
  radius: 5,
  slug: "mars",
};

const body = { color: "#ffffff", radius: 5 };
const bodies = [
  { ...body, name: "Sun", point: [0, 0] as const, slug: "sun" },
  { ...body, name: "Moon", point: [6, 0] as const, slug: "moon" },
];
const aspect = {
  bodyASlug: "sun",
  bodyBSlug: "moon",
  bodySlugs: ["sun", "moon"],
  color: "#00000a",
  eventId: "1",
  glyph: "□",
  group: "minor",
  name: "Square",
  slug: "square",
} as const;
const almanac = {
  aspects: [aspect],
  bodies: [],
  bodyEvents: new Map(),
  eclipses: [
    {
      color: "#00000b",
      eventId: "2",
      glyph: "🌑",
      kind: "solar",
      name: "Total solar eclipse",
    },
  ],
  signs: [],
  wheel: [],
} as const;

/** The bodies alone: the hook over a view with no lines. */
function shapeBodies(
  view: SkyfieldView,
  almanac: UseSkyfieldBodiesProperties["almanac"],
  symbols: UseSkyfieldBodiesProperties["symbols"],
): readonly SkyfieldShape[] {
  return renderHook(() =>
    useSkyfieldBodies({
      almanac,
      highlight: undefined,
      symbols,
      view: { ...view, aspects: [], eclipses: [] },
    }),
  ).result.current.bodyShapes;
}

/** The aspect and eclipse lines alone: the hook over a view with no bodies. */
function shapeChords(
  view: SkyfieldView,
  {
    highlight,
    symbols,
  }: Readonly<Pick<UseSkyfieldBodiesProperties, "highlight" | "symbols">>,
): readonly SkyfieldShape[] {
  return renderHook(() =>
    useSkyfieldBodies({
      almanac: undefined,
      highlight,
      symbols,
      view: { ...view, bodies: [] },
    }),
  ).result.current.bodyShapes;
}

describe(useSkyfieldBodies, () => {
  it("returns its result", () => {
    const view = createSkyfieldView(
      createSkyfieldScene(
        {},
        {
          bodies: [
            {
              color: "#ff0000",
              name: "Mars",
              point: [0, 0],
              radius: 5,
              slug: "mars",
            },
          ],
        },
      ),
    );
    const { result } = renderHook(() =>
      useSkyfieldBodies({
        almanac: undefined,
        highlight: undefined,
        symbols: "emojis",
        view,
      }),
    );

    const { bodyShapes } = result.current;

    expect(result.current).toStrictEqual({ bodyShapes });
    expect(bodyShapes).toMatchObject([
      { kind: "path", origin: { x: 400, y: 200 } },
      { kind: "mark", point: { x: 400, y: 200 } },
    ]);
  });

  describe("shapeChords", () => {
    const view = createSkyfieldView(
      createSkyfieldScene({}, { almanac, bodies }),
    );
    const aspects = { ...view, eclipses: [] };
    const eclipses = { ...view, aspects: [] };
    const options = {
      highlight: undefined,
      options: createSkyfieldOptions(),
      symbols: "emojis",
    } as const;

    it("joins two bodies with a straight dashed chord and a badge", () => {
      const recording = paintShapes(shapeChords(aspects, options));
      const [chord] = recording.named("stroke");

      expect(recording.named("moveTo")[0]?.args).toStrictEqual([400, 200]);
      expect(chord?.state).toMatchObject({
        globalAlpha: 0.6,
        lineDash: [4, 4],
      });
      expect(recording.named("fillText")[0]?.args[0]).toMatch(/°$/u);
      // The dark disc behind the badge is only for glyph icons.
      expect(recording.named("arc")).toHaveLength(0);
    });

    it("draws both parts of a chord cut at the map's edge", () => {
      const cut = createSkyfieldView(
        createSkyfieldScene(
          {},
          {
            almanac,
            bodies: [
              { ...body, name: "Sun", point: [23, 0], slug: "sun" },
              { ...body, name: "Moon", point: [3, 0], slug: "moon" },
            ],
          },
        ),
        createSkyfieldFrame({ projection: "equirectangular" }),
      );
      const recording = paintShapes(
        shapeChords({ ...cut, eclipses: [] }, options),
      );

      expect(cut.aspects[0]?.runs).toHaveLength(2);
      expect(recording.named("moveTo").map(({ args }) => args)).toStrictEqual(
        cut.aspects[0]?.runs.map(([start]) => [start.x, start.y]),
      );
    });

    it("brightens the hovered chord and backs a glyph badge", () => {
      const recording = paintShapes(
        shapeChords(aspects, {
          ...options,
          highlight: "aspect:square:sun:moon",
          symbols: "glyphs",
        }),
      );

      expect(recording.named("stroke")[0]?.state).toMatchObject({
        globalAlpha: 1,
        lineWidth: 2.8,
      });
      expect(recording.named("arc")[0]?.args[2]).toBe(8);
    });

    it("draws nothing for a body that is not in the sky", () => {
      const empty = createSkyfieldView(createSkyfieldScene({}, { almanac }));

      expect(shapeChords(empty, options)).toHaveLength(0);
    });

    it("draws an eclipse alike whether hovered or not", () => {
      const recording = paintShapes(
        shapeChords(eclipses, { ...options, highlight: "eclipse:solar" }),
      );

      expect(recording.named("stroke").map((call) => call.state)).toMatchObject(
        [
          { globalAlpha: 0.24, lineDash: [], lineWidth: 6 },
          { globalAlpha: 0.95, lineDash: [6, 3], lineWidth: 2.4 },
        ],
      );
      expect(recording.named("fillText")[0]?.args[0]).toContain(
        "Total solar eclipse",
      );
    });
  });

  describe("an eclipse's icon", () => {
    it("draws the glyph of the eclipse's type beside its name", () => {
      const [eclipse] = almanac.eclipses;
      const view = createSkyfieldView(
        createSkyfieldScene(
          {},
          {
            almanac: {
              ...almanac,
              aspects: [],
              eclipses: [
                { ...eclipse, name: "🌐☀️🐉🎯 Total Solar Eclipse maximum" },
              ],
            },
            bodies,
          },
        ),
      );
      const mark = shapeChords(view, {
        highlight: undefined,
        symbols: "glyphs",
      }).find((shape) => shape.kind === "mark");

      expect(mark?.icons).toHaveLength(1);
      expect(mark?.icons[0]?.url).toBe(
        URL_BY_FILE["total-solar-eclipse-icon.svg"],
      );
    });
  });

  describe("shapeBodies", () => {
    it("draws a disc with a dark rim and its label beside it", () => {
      const view = createSkyfieldView(
        createSkyfieldScene({}, { bodies: [mars] }),
      );
      const recording = paintShapes(shapeBodies(view, undefined, "emojis"));

      const [label] = recording.named("fillText");

      expect(recording.named("arc")[0]?.args.slice(0, 3)).toStrictEqual([
        0, 0, 5,
      ]);
      expect(recording.named("stroke")[0]?.state).toMatchObject({
        strokeStyle: "#04060f",
      });
      expect(label?.args.slice(1)).toStrictEqual([10, 4]);
      expect(label?.args[0]).toContain("Mars");
    });

    it("slides the label clear of the shapes about the body", () => {
      const almanac = {
        aspects: [],
        bodies: [],
        bodyEvents: new Map([
          [
            "mars",
            [
              {
                eventId: "1",
                kind: "motion" as const,
                name: "s",
                slug: "station",
              },
            ],
          ],
        ]),
        eclipses: [],
        signs: [],
        wheel: [],
      };

      const view = createSkyfieldView(
        createSkyfieldScene({}, { bodies: [mars] }),
      );
      const recording = paintShapes(shapeBodies(view, almanac, "emojis"));

      // A station's ring reaches 3.4 radii, and the label starts 2 past it.
      expect(recording.named("fillText")[0]?.args[1]).toBeCloseTo(19);
    });
  });
});
