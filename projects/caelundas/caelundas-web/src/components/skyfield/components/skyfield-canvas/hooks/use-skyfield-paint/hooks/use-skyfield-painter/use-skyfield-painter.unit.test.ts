import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { installRecordingContext } from "../../../../../../../../../testing/browser/recording-context";
import {
  createSkyfieldFrame,
  paintShapes,
} from "../../../../../../../../../testing/browser/skyfield-scene";

import { useSkyfieldPainter } from "./use-skyfield-painter";

import type {
  SkyfieldMark,
  SkyfieldPath,
} from "../../../use-skyfield-shapes/use-skyfield-shapes.types";

const { paintSkyfieldCanvas } = renderHook(() => useSkyfieldPainter()).result
  .current;

const mark: SkyfieldMark = {
  alpha: 0.8,
  icons: [],
  kind: "mark",
  point: { x: 100, y: 200 },
  scale: 2,
  texts: [
    {
      align: "left",
      color: "#444444",
      font: "12px serif",
      halo: true,
      size: 12,
      text: "Mars",
      x: 7,
      y: 4,
    },
  ],
};

/** A disc and a diamond about the mark's point. */
const paths: SkyfieldPath[] = [
  {
    arcs: [{ radius: 5, x: 2, y: 0 }],
    fill: { alpha: 1, color: "#222222" },
    kind: "path",
    origin: { x: 100, y: 200 },
    scale: 2,
    stroke: { alpha: 1, color: "#333333", screen: true, width: 1 },
  },
  {
    closed: true,
    fill: { alpha: 0.8, color: "#111111" },
    kind: "path",
    origin: { x: 100, y: 200 },
    runs: [
      [
        { x: 0, y: -4 },
        { x: 4, y: 0 },
      ],
    ],
    scale: 2,
  },
];

describe(useSkyfieldPainter, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useSkyfieldPainter());

    expect(result.current).toStrictEqual({
      paintSkyfieldCanvas: expect.any(Function) as unknown,
    });
  });

  describe("marks", () => {
    it("draws the disc, diamond and outlined words about the point", () => {
      const recording = paintShapes([...paths, mark]);

      expect(recording.named("translate")[0]?.args).toStrictEqual([100, 200]);
      expect(recording.named("scale")[0]?.args).toStrictEqual([2, 2]);
      expect(recording.named("arc")[0]?.args.slice(0, 3)).toStrictEqual([
        2, 0, 5,
      ]);
      expect(recording.named("stroke")[0]?.state).toMatchObject({
        lineWidth: 0.5,
      });
      expect(recording.named("moveTo")[0]?.args).toStrictEqual([0, -4]);
      expect(recording.named("strokeText")[0]?.state).toMatchObject({
        lineWidth: 3.5,
        strokeStyle: "#04060f",
      });
      expect(recording.named("fillText")[0]?.args).toStrictEqual([
        "Mars",
        7,
        4,
      ]);
      expect(recording.named("fillText")[0]?.state).toMatchObject({
        fillStyle: "#444444",
        globalAlpha: 0.8,
      });
    });

    it("skips a mark far off the canvas", () => {
      const recording = paintShapes([{ ...mark, point: { x: -500, y: 0 } }]);

      expect(recording.named("translate")).toHaveLength(0);
    });
  });

  describe("paintSkyfieldCanvas", () => {
    it("draws the tuning view's rings, window and names", () => {
      const recording = installRecordingContext();

      paintSkyfieldCanvas(
        document.createElement("canvas"),
        [],
        createSkyfieldFrame({
          tuning: { backdrop: createSkyfieldFrame(), inner: 20, outer: 270 },
          zoom: 0.4,
        }),
      );

      expect(recording.named("arc").map((call) => call.args[2])).toStrictEqual([
        270,
        20,
        26 * 0.4,
      ]);
      expect(recording.named("strokeRect")[0]?.args).toStrictEqual([
        240, 180, 320, 240,
      ]);
      expect(
        recording.named("fillText").map((call) => call.args[0]),
      ).toStrictEqual(["pole", "screen"]);
    });

    it("doubles the backing store on a 2x screen", () => {
      const recording = installRecordingContext();
      const canvas = document.createElement("canvas");

      vi.stubGlobal("devicePixelRatio", 2);
      paintSkyfieldCanvas(canvas, [], createSkyfieldFrame());
      vi.unstubAllGlobals();

      expect([canvas.width, canvas.height]).toStrictEqual([1600, 1200]);
      expect(canvas.style.width).toBe("800px");
      expect(recording.named("setTransform")[0]?.args).toStrictEqual([
        2, 0, 0, 2, 0, 0,
      ]);
      expect(recording.named("clearRect")[0]?.args).toStrictEqual([
        0, 0, 800, 600,
      ]);
    });

    it("caps a huge canvas at 16 777 216 pixels", () => {
      installRecordingContext();

      const canvas = document.createElement("canvas");

      paintSkyfieldCanvas(
        canvas,
        [],
        createSkyfieldFrame({ viewport: { height: 8192, width: 8192 } }),
      );

      expect([canvas.width, canvas.height]).toStrictEqual([4096, 4096]);
    });

    it("keeps the style size true to a window past the cap", () => {
      installRecordingContext();

      const canvas = document.createElement("canvas");

      for (const side of [8192, 9000]) {
        paintSkyfieldCanvas(
          canvas,
          [],
          createSkyfieldFrame({ viewport: { height: side, width: side } }),
        );
      }

      // Both sizes are capped to one backing store.
      expect(canvas.width).toBe(4096);
      expect([canvas.style.width, canvas.style.height]).toStrictEqual([
        "9000px",
        "9000px",
      ]);
    });
  });
});
