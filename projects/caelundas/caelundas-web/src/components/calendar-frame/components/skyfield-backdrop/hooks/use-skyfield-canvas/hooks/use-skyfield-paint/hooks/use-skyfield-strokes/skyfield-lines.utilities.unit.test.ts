import { describe, expect, it } from "vitest";

import { createRecordingContext } from "../../../../../../../../../../../testing/browser/recording-context";
import {
  createSkyfieldFrame,
  createSkyfieldPen,
  createSkyfieldScene,
  createSkyfieldStyle,
} from "../../../../../../../../../../../testing/browser/skyfield-scene";

import {
  applyStroke,
  drawSignBoundaries,
  drawSkyGround,
  drawSkyLines,
  drawWheelLines,
  isOnCanvas,
  strokeSkyCurve,
  toSkyPoint,
} from "./skyfield-lines.utilities";

/** A segment along the equator from hour 0 to hour 6. */
const POINTS = [
  [0, 0],
  [6, 0],
];

/** Draws one layer and answers each stroke's state. */
function strokesOf(
  layer: typeof drawSkyLines,
  scene = createSkyfieldScene(),
  style = createSkyfieldStyle(),
): Readonly<Record<string, unknown>>[] {
  const recording = createRecordingContext();

  layer(createSkyfieldPen(recording.context), scene, style);

  return recording.named("stroke").map((call) => call.state);
}

describe("lines utilities", () => {
  describe(drawSignBoundaries, () => {
    const scene = createSkyfieldScene({
      signBoundaries: [{ points: POINTS, sign: "aries" }],
    });

    it("draws ticks solid and three times the ecliptic's opacity", () => {
      const [tick] = strokesOf(drawSignBoundaries, scene);

      expect(tick).toMatchObject({
        globalAlpha: 0.3 * 3,
        lineDash: [],
        lineWidth: 1.4,
        strokeStyle: "#000002",
      });
    });

    it("draws pie meridians dashed and fainter", () => {
      const [meridian] = strokesOf(
        drawSignBoundaries,
        scene,
        createSkyfieldStyle({ signPie: true }),
      );

      expect(meridian).toMatchObject({
        globalAlpha: 0.3 * 1.8,
        lineDash: [4, 6],
        lineWidth: 1,
      });
    });
  });

  describe(drawSkyGround, () => {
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
      const strokes = strokesOf(drawSkyGround, scene);
      const borders = strokes.filter(
        (state) => state["strokeStyle"] === "#000001",
      );

      expect(borders).toHaveLength(1);
      expect(borders[0]).toMatchObject({ globalAlpha: 0.5, lineDash: [2, 4] });
    });

    it("leaves borders out when off or neither neighbor is selected", () => {
      const off = strokesOf(
        drawSkyGround,
        scene,
        createSkyfieldStyle({ boundaries: false }),
      );
      const unselected = strokesOf(
        drawSkyGround,
        createSkyfieldScene({ ...scene.sky, selectedConstellations: ["Leo"] }),
      );

      expect(
        [...off, ...unselected].map((state) => state["strokeStyle"]),
      ).toStrictEqual(["#000002", "#000002"]);
    });

    it("rings the interactive sky at the catalog's edge", () => {
      const recording = createRecordingContext();

      drawSkyGround(
        createSkyfieldPen(recording.context),
        createSkyfieldScene(),
        createSkyfieldStyle({ ecliptic: false, mapBoundary: true }),
      );

      const [ring] = recording.named("arc");

      expect(ring?.args.slice(0, 2)).toStrictEqual([400, 300]);
      expect(ring?.args[2]).toBeCloseTo(100 * Math.tan((135 * Math.PI) / 360));
      expect(ring?.state).toMatchObject({ lineDash: [6, 4] });
    });
  });

  describe(drawSkyLines, () => {
    const scene = createSkyfieldScene(
      {
        constellationSegments: [
          { designation: "Ari", points: POINTS },
          { designation: "Tau", points: POINTS },
        ],
      },
      { highlight: "constellation:Tau" },
    );

    it("brightens the hovered figure", () => {
      expect(strokesOf(drawSkyLines, scene)).toMatchObject([
        { globalAlpha: 0.4, lineWidth: 1, strokeStyle: "#000003" },
        { globalAlpha: 0.95, lineWidth: 2.2, strokeStyle: "#000003" },
      ]);
    });

    it("hides the figures when lines are off", () => {
      const style = createSkyfieldStyle({ lines: false });

      expect(strokesOf(drawSkyLines, scene, style)).toHaveLength(0);
    });
  });

  describe(drawWheelLines, () => {
    it("draws ticks, the season's arc, spokes and hexadecans", () => {
      const division = { labelPoint: [0, 0], name: "n", points: POINTS };
      const scene = createSkyfieldScene({
        activeSeasonArc: { color: "#0000aa", points: POINTS, slug: "spring" },
        hexadecans: [POINTS],
        signSubdivisions: [POINTS],
        wheelDivisions: [
          { ...division, color: "#0000bb", kind: "quarter", slug: "a" },
          { ...division, color: "#0000cc", kind: "cross-quarter", slug: "b" },
        ],
      });

      expect(strokesOf(drawWheelLines, scene)).toMatchObject([
        { lineDash: [2, 2], lineWidth: 0.7, strokeStyle: "#ffffff" },
        { globalAlpha: 0.45, lineWidth: 4, strokeStyle: "#0000aa" },
        { globalAlpha: 0.46, lineDash: [], lineWidth: 1.3 },
        { globalAlpha: 0.32, lineDash: [4, 4], lineWidth: 0.95 },
        { lineDash: [2, 3], lineWidth: 0.8, strokeStyle: "#fde68a" },
      ]);
    });
  });

  describe(applyStroke, () => {
    it("scales the width and dash by the pen", () => {
      const recording = createRecordingContext();
      const { context } = recording;

      applyStroke(createSkyfieldPen(context, { strokeScale: 0.5 }), {
        alpha: 0.2,
        color: "#123456",
        dash: [6, 4],
        width: 2,
      });

      expect(context.globalAlpha).toBe(0.2);
      expect(context.lineCap).toBe("butt");
      expect(context.lineWidth).toBe(1);
      expect(context.strokeStyle).toBe("#123456");
      expect(recording.named("setLineDash")[0]?.args).toStrictEqual([[3, 2]]);
    });
  });

  describe(isOnCanvas, () => {
    it("counts a place within its reach of the window", () => {
      const viewport = { height: 600, width: 800 };

      expect(isOnCanvas(viewport, { x: -5, y: 10 }, 5)).toBe(true);
      expect(isOnCanvas(viewport, { x: -6, y: 10 }, 5)).toBe(false);
    });
  });

  describe(strokeSkyCurve, () => {
    it("draws a segment as a move and a line", () => {
      const recording = createRecordingContext();

      strokeSkyCurve(createSkyfieldPen(recording.context), [
        [0, 0],
        [6, 0],
      ]);

      const [move] = recording.named("moveTo");
      const [line] = recording.named("lineTo");

      expect(move?.args).toStrictEqual([400, 200]);
      expect(line?.args[0]).toBeCloseTo(500);
      expect(line?.args[1]).toBeCloseTo(300);
      expect(recording.named("stroke")).toHaveLength(1);
    });

    it("splits a curve that leaves the sky into two runs", () => {
      const recording = createRecordingContext();

      // -80 degrees lies 170 from the pole, past the sky's 135.
      strokeSkyCurve(createSkyfieldPen(recording.context), [
        [0, 0],
        [1, 0],
        [2, -80],
        [3, 0],
        [4, 0],
      ]);

      expect(recording.named("moveTo")).toHaveLength(2);
      expect(recording.named("lineTo")).toHaveLength(2);
    });

    it("draws nothing for a lone point or a curve off the canvas", () => {
      const recording = createRecordingContext();
      const frame = createSkyfieldFrame({ pole: { x: 5000, y: 5000 } });

      strokeSkyCurve(createSkyfieldPen(recording.context), [[0, 0]]);
      strokeSkyCurve(createSkyfieldPen(recording.context, { frame }), [
        [0, 0],
        [6, 0],
      ]);

      expect(recording.named("stroke")).toHaveLength(0);
    });
  });

  describe(toSkyPoint, () => {
    it("reads hours then degrees", () => {
      expect(toSkyPoint([3, 45])).toStrictEqual([3, 45]);
    });
  });
});
