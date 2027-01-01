import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  createSkyfieldFrame,
  createSkyfieldOptions,
  createSkyfieldScene,
  createSkyfieldStar,
  createSkyfieldView,
  paintShapes,
} from "../../../../../../../testing/browser/skyfield-scene";

import { useSkyfieldShapes } from "./use-skyfield-shapes";

import type { SkyfieldView } from "../use-skyfield-view/use-skyfield-view.types";
import type {
  SkyfieldShape,
  UseSkyfieldShapesProperties,
} from "./use-skyfield-shapes.types";

/** The sky's own shapes for a view, with no wheel or bodies about them. */
function drawSky(
  view: SkyfieldView,
  options: UseSkyfieldShapesProperties["options"],
  highlight?: string,
): readonly SkyfieldShape[] {
  return renderHook(() =>
    useSkyfieldShapes({
      bodyShapes: [],
      highlight,
      options,
      view,
      wheelShapes: [],
    }),
  ).result.current.shapes;
}

/** The constellation figures alone, drawn after the ground. */
function shapeFigures(
  view: SkyfieldView,
  options: UseSkyfieldShapesProperties["options"],
  highlight: string | undefined,
): readonly SkyfieldShape[] {
  return shapeLines(view, options, highlight).slice(
    shapeGround(view, options).length,
  );
}

/** The ground's lines alone. */
function shapeGround(
  view: SkyfieldView,
  options: UseSkyfieldShapesProperties["options"],
): readonly SkyfieldShape[] {
  return shapeLines({ ...view, figures: [] }, options);
}

/** The ground and figures: what is drawn before the stars' glows. */
function shapeLines(
  view: SkyfieldView,
  options: UseSkyfieldShapesProperties["options"],
  highlight?: string,
): readonly SkyfieldShape[] {
  const shapes = drawSky(view, options, highlight);

  return shapes.slice(
    0,
    shapes.findIndex((shape) => shape.kind === "glows"),
  );
}

/** The stars and their glows alone. */
function shapeStars(
  view: SkyfieldView,
  options: UseSkyfieldShapesProperties["options"],
): readonly SkyfieldShape[] {
  const shapes = drawSky(view, options);

  return shapes.slice(shapes.findIndex((shape) => shape.kind === "glows"));
}

/** A segment along the equator from hour 0 to hour 6. */
const POINTS = [
  [0, 0],
  [6, 0],
];

/** Paints shapes and answers each stroke's state. */
function strokesOf(
  shapes: readonly SkyfieldShape[],
): Readonly<Record<string, unknown>>[] {
  return paintShapes(shapes)
    .named("stroke")
    .map((call) => call.state);
}

describe(useSkyfieldShapes, () => {
  it("returns its result", () => {
    const view = createSkyfieldView(
      createSkyfieldScene({
        ecliptic: [
          [0, 0],
          [6, 0],
        ],
        stars: [createSkyfieldStar()],
      }),
    );
    const marker = (color: string): SkyfieldShape => ({
      circles: [],
      color,
      kind: "dots",
    });
    const { result } = renderHook(() =>
      useSkyfieldShapes({
        bodyShapes: [marker("bodies")],
        highlight: undefined,
        options: createSkyfieldOptions(),
        view,
        wheelShapes: [marker("labels")],
      }),
    );

    const { shapes } = result.current;

    expect(result.current).toStrictEqual({ shapes });
    expect(
      shapes.map((shape) => (shape.kind === "dots" ? shape.color : shape.kind)),
    ).toStrictEqual(["path", "labels", "glows", "#ffffff", "bodies"]);
  });

  const plain = createSkyfieldOptions();

  describe("sign boundaries", () => {
    const scene = createSkyfieldScene({
      signBoundaries: [POINTS],
    });

    it("draws ticks solid and three times the ecliptic's opacity", () => {
      const [tick] = strokesOf(shapeGround(createSkyfieldView(scene), plain));

      expect(tick).toMatchObject({
        globalAlpha: 0.3 * 3,
        lineDash: [],
        lineWidth: 1.4,
        strokeStyle: "#000002",
      });
    });

    it("draws pie meridians dashed and fainter", () => {
      const [meridian] = strokesOf(
        shapeGround(createSkyfieldView(scene), { ...plain, signPie: true }),
      );

      expect(meridian).toMatchObject({
        globalAlpha: 0.3 * 1.8,
        lineDash: [4, 6],
        lineWidth: 1,
      });
    });
  });

  describe("shapeGround", () => {
    const scene = createSkyfieldScene({
      constellationBoundaries: [
        {
          firstConstellationId: "Ari",
          points: POINTS,
          secondConstellationId: "Tau",
        },
      ],
      ecliptic: POINTS,
      selectedConstellations: ["Ari", "Tau"],
    });

    it("strokes a border shared by two selected figures once, dashed", () => {
      const strokes = strokesOf(
        shapeGround(createSkyfieldView(scene), createSkyfieldOptions()),
      );
      const borders = strokes.filter(
        (state) => state["strokeStyle"] === "#000001",
      );

      expect(borders).toHaveLength(1);
      expect(borders[0]).toMatchObject({ globalAlpha: 0.5, lineDash: [2, 4] });
    });

    it("leaves borders out when off or neither neighbor is selected", () => {
      const off = strokesOf(
        shapeGround(
          createSkyfieldView(scene),
          createSkyfieldOptions({ boundaries: false }),
        ),
      );
      const unselected = strokesOf(
        shapeGround(
          createSkyfieldView(
            createSkyfieldScene({
              ...scene.sky,
              selectedConstellations: ["Leo"],
            }),
          ),
          createSkyfieldOptions(),
        ),
      );

      expect(
        [...off, ...unselected].map((state) => state["strokeStyle"]),
      ).toStrictEqual(["#000002", "#000002"]);
    });

    it("frames a cylindrical map in a closed rectangle", () => {
      const recording = paintShapes(
        shapeGround(
          createSkyfieldView(
            createSkyfieldScene(),
            createSkyfieldFrame({ projection: "equirectangular" }),
          ),
          createSkyfieldOptions({ ecliptic: false, interactive: true }),
        ),
      );
      const left = expect.closeTo(400 - 50 * Math.PI, 6) as number;
      const right = expect.closeTo(400 + 50 * Math.PI, 6) as number;
      const top = expect.closeTo(300 - 25 * Math.PI, 6) as number;
      const bottom = expect.closeTo(300 + 25 * Math.PI, 6) as number;

      expect(recording.named("arc")).toHaveLength(0);
      expect(recording.named("moveTo")[0]?.args).toStrictEqual([left, top]);
      expect(recording.named("lineTo").map(({ args }) => args)).toStrictEqual([
        [right, top],
        [right, bottom],
        [left, bottom],
      ]);
      expect(recording.named("closePath")).toHaveLength(1);
    });

    it("rings a map wider than it is tall with an ellipse", () => {
      const recording = paintShapes(
        shapeGround(
          {
            ...createSkyfieldView(),
            mapEdge: { halfHeight: 50, halfWidth: 100, isRectangle: false },
          },
          createSkyfieldOptions({ ecliptic: false, interactive: true }),
        ),
      );

      expect(recording.named("ellipse")[0]?.args.slice(0, 4)).toStrictEqual([
        400, 300, 100, 50,
      ]);
    });

    it("rings a sky between maps with the line between their edges", () => {
      const outline = [
        { x: 1, y: 2 },
        { x: 3, y: 4 },
        { x: 5, y: 6 },
      ];
      const recording = paintShapes(
        shapeGround(
          {
            ...createSkyfieldView(),
            mapEdge: {
              halfHeight: 50,
              halfWidth: 100,
              isRectangle: true,
              outline,
            },
          },
          createSkyfieldOptions({ ecliptic: false, interactive: true }),
        ),
      );

      expect(recording.named("moveTo")[0]?.args).toStrictEqual([1, 2]);
      expect(recording.named("lineTo").map(({ args }) => args)).toStrictEqual([
        [3, 4],
        [5, 6],
      ]);
      expect(recording.named("closePath")).toHaveLength(1);
    });

    it("rings the interactive sky at the catalog's edge", () => {
      const recording = paintShapes(
        shapeGround(
          createSkyfieldView(),
          createSkyfieldOptions({ ecliptic: false, interactive: true }),
        ),
      );

      const [ring] = recording.named("arc");

      expect(ring?.args.slice(0, 2)).toStrictEqual([400, 300]);
      expect(ring?.args[2]).toBeCloseTo(100 * Math.tan((135 * Math.PI) / 360));
      expect(recording.named("stroke")[0]?.state).toMatchObject({
        lineDash: [6, 4],
      });
    });
  });

  it("rings no interactive tuning view, whose own rings bound it", () => {
    const frame = createSkyfieldFrame();
    const tuned = createSkyfieldFrame({
      tuning: { backdrop: frame, inner: 0, outer: 200 },
    });
    const options = createSkyfieldOptions({
      debug: true,
      ecliptic: false,
      interactive: true,
    });
    const countArcs = (at: typeof frame): number =>
      paintShapes(
        shapeGround(createSkyfieldView(createSkyfieldScene(), at), options),
      ).named("arc").length;

    expect(countArcs(tuned)).toBe(0);
    // A map with no tuning view keeps its edge.
    expect(countArcs(frame)).toBe(1);
  });

  describe("shapeFigures", () => {
    const view = createSkyfieldView(
      createSkyfieldScene({
        constellationSegments: [
          { designation: "Ari", points: POINTS },
          { designation: "Tau", points: POINTS },
        ],
      }),
    );

    it("brightens the hovered figure", () => {
      expect(
        strokesOf(
          shapeFigures(view, createSkyfieldOptions(), "constellation:Tau"),
        ),
      ).toMatchObject([
        { globalAlpha: 0.4, lineWidth: 1, strokeStyle: "#000003" },
        { globalAlpha: 0.95, lineWidth: 2.2, strokeStyle: "#000003" },
      ]);
    });

    it("hides the figures when lines are off", () => {
      const options = createSkyfieldOptions({ lines: false });

      expect(shapeFigures(view, options, undefined)).toHaveLength(0);
    });
  });

  describe("stars", () => {
    it("fills one path for each color", () => {
      const scene = createSkyfieldScene({
        stars: [
          createSkyfieldStar(),
          createSkyfieldStar({ rightAscensionHours: 6 }),
          createSkyfieldStar({ color: "#ff0000", rightAscensionHours: 12 }),
        ],
      });
      const recording = paintShapes(
        shapeStars(createSkyfieldView(scene), createSkyfieldOptions()),
      );

      const [first] = recording.named("arc");

      expect(recording.named("fill")).toHaveLength(2);
      expect(recording.named("arc")).toHaveLength(3);
      // Magnitude 4: 2.9 less 4 times 0.34.
      expect(first?.args[2]).toBeCloseTo(1.54);
    });

    it("puts a glow behind a bright star, 4.2 radii wide", () => {
      const scene = createSkyfieldScene({
        stars: [createSkyfieldStar({ magnitude: 0 })],
      });
      const recording = paintShapes(
        shapeStars(createSkyfieldView(scene), createSkyfieldOptions()),
      );

      const [glow] = recording.named("drawImage");

      expect(glow?.args[3]).toBeCloseTo(2 * 4.2 * 2.9);
    });

    it("outlines the Pleiades on the interactive sky alone", () => {
      const scene = createSkyfieldScene({
        stars: [createSkyfieldStar({ hipparcosNumber: 17_702 })],
      });
      const strokes = [true, false].map((interactive) =>
        paintShapes(
          shapeStars(
            createSkyfieldView(scene),
            createSkyfieldOptions({ interactive }),
          ),
        )
          .named("stroke")
          .map((call) => call.state),
      );

      expect(
        paintShapes(
          shapeStars(
            createSkyfieldView(scene),
            createSkyfieldOptions({ interactive: true }),
          ),
        )
          .named("moveTo")
          .map((call) => call.args),
      ).toStrictEqual([[expect.closeTo(401.54), 200]]);
      expect(strokes[0]).toMatchObject([
        { lineCap: "round", lineWidth: 1.5, strokeStyle: "#7dd3fc" },
      ]);
      expect(strokes[1]).toStrictEqual([]);
    });

    it("restyles a Pleiad within its color's batch", () => {
      const scene = createSkyfieldScene({
        stars: [
          createSkyfieldStar({ hipparcosNumber: 17_702 }),
          createSkyfieldStar({ rightAscensionHours: 6 }),
          createSkyfieldStar({ color: "#ff0000", rightAscensionHours: 12 }),
        ],
      });
      const recording = paintShapes(
        shapeStars(
          createSkyfieldView(scene),
          createSkyfieldOptions({ interactive: true }),
        ),
      );

      expect(
        recording.named("fill").map((call) => call.state["fillStyle"]),
      ).toStrictEqual(["#ffffff", "#7dd3fc", "#ff0000"]);
    });

    it("enlarges the dots in the tuning view", () => {
      const scene = createSkyfieldScene({ stars: [createSkyfieldStar()] });
      const recording = paintShapes(
        shapeStars(
          createSkyfieldView(
            scene,
            createSkyfieldFrame({
              tuning: { backdrop: createSkyfieldFrame(), inner: 0, outer: 200 },
            }),
          ),
          createSkyfieldOptions(),
        ),
      );

      expect(recording.named("arc")[0]?.args[2]).toBeCloseTo(1.54 * 2.4);
    });
  });
});
