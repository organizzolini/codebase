import { describe, expect, it } from "vitest";

import {
  createSkyfieldScene,
  createSkyfieldStyle,
  createSkyfieldView,
  paintShapes,
} from "../../../../../../../../../testing/browser/skyfield-scene";

import { shapeFigures, shapeGround } from "./skyfield-grid.utilities";

import type { SkyfieldShape } from "./use-skyfield-shapes.types";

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

describe("skyfield grid utilities", () => {
  const plain = createSkyfieldStyle();

  describe("sign boundaries", () => {
    const scene = createSkyfieldScene({
      signBoundaries: [{ points: POINTS, sign: "aries" }],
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

  describe(shapeGround, () => {
    const scene = createSkyfieldScene({
      constellationBoundaries: [
        {
          firstConstellationId: "Ari",
          points: POINTS,
          secondConstellationId: "Tau",
          sequence: 1,
        },
      ],
      ecliptic: POINTS,
      selectedConstellations: ["Ari", "Tau"],
    });

    it("strokes a border shared by two selected figures once, dashed", () => {
      const strokes = strokesOf(
        shapeGround(createSkyfieldView(scene), createSkyfieldStyle()),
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
          createSkyfieldStyle({ boundaries: false }),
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
          createSkyfieldStyle(),
        ),
      );

      expect(
        [...off, ...unselected].map((state) => state["strokeStyle"]),
      ).toStrictEqual(["#000002", "#000002"]);
    });

    it("rings the interactive sky at the catalog's edge", () => {
      const recording = paintShapes(
        shapeGround(
          createSkyfieldView(),
          createSkyfieldStyle({ ecliptic: false, mapBoundary: true }),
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

  describe(shapeFigures, () => {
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
          shapeFigures(view, createSkyfieldStyle(), "constellation:Tau"),
        ),
      ).toMatchObject([
        { globalAlpha: 0.4, lineWidth: 1, strokeStyle: "#000003" },
        { globalAlpha: 0.95, lineWidth: 2.2, strokeStyle: "#000003" },
      ]);
    });

    it("hides the figures when lines are off", () => {
      const style = createSkyfieldStyle({ lines: false });

      expect(shapeFigures(view, style, undefined)).toHaveLength(0);
    });
  });
});
