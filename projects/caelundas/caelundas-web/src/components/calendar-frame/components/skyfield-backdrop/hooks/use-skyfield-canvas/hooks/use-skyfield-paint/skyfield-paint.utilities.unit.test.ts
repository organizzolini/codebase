import { describe, expect, it, vi } from "vitest";

import {
  createRecordingContext,
  installRecordingContext,
} from "../../../../../../../../../testing/browser/recording-context";
import {
  createSkyfieldFrame,
  createSkyfieldScene,
  createSkyfieldStar,
  createSkyfieldStyle,
} from "../../../../../../../../../testing/browser/skyfield-scene";

import {
  drawSkyfield,
  drawSkyfieldTuning,
  paintSkyfieldCanvas,
} from "./skyfield-paint.utilities";

const segment = {
  designation: "Ari",
  points: [
    [0, 0],
    [6, 0],
  ],
};
const scene = createSkyfieldScene({
  constellationSegments: [segment],
  stars: [createSkyfieldStar(), createSkyfieldStar({ rightAscensionHours: 6 })],
});
const painting = {
  frame: createSkyfieldFrame(),
  scene,
  style: createSkyfieldStyle(),
};

describe("skyfield paint utilities", () => {
  describe(drawSkyfield, () => {
    it("draws two stars over their one segment", () => {
      const recording = installRecordingContext();

      drawSkyfield(recording.context, painting);

      const names = recording.calls.map((call) => call.name);
      const [first, second] = recording.named("arc");

      expect(names.indexOf("lineTo")).toBeLessThan(names.indexOf("arc"));
      expect(first?.args.slice(0, 2)).toStrictEqual([400, 200]);
      expect(second?.args[0]).toBeCloseTo(500);
      expect(recording.named("lineTo")[0]?.args[0]).toBeCloseTo(500);
      expect(recording.named("clip")).toHaveLength(0);
    });

    it("draws whole the stars whose centres lie between the rings", () => {
      const recording = installRecordingContext();

      // Hour 0 on the equator is 100 pixels from the pole.
      drawSkyfield(recording.context, {
        ...painting,
        frame: createSkyfieldFrame({
          starRing: { inner: 0, outer: 100.5 },
          zoom: 0.5,
        }),
        style: createSkyfieldStyle({ tuning: true }),
      });

      expect(recording.named("clip")).toHaveLength(0);
      expect(recording.named("arc")).toHaveLength(2);
      expect(recording.named("stroke")[0]?.state).toMatchObject({
        lineWidth: 0.5,
      });
    });

    it("leaves out what lies beyond a ring", () => {
      const recording = installRecordingContext();

      drawSkyfield(recording.context, {
        ...painting,
        frame: createSkyfieldFrame({ starRing: { inner: 0, outer: 99 } }),
        style: createSkyfieldStyle({ tuning: true }),
      });

      expect(recording.named("arc")).toHaveLength(0);
      expect(recording.named("lineTo")).toHaveLength(0);
    });
  });

  describe(drawSkyfieldTuning, () => {
    it("draws the rings, the window and the pole's names", () => {
      const recording = createRecordingContext();

      drawSkyfieldTuning(
        recording.context,
        createSkyfieldFrame(),
        createSkyfieldFrame({
          starRing: { inner: 20, outer: 270 },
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
  });

  describe(paintSkyfieldCanvas, () => {
    it("doubles the backing store on a 2x screen", () => {
      const recording = installRecordingContext();
      const canvas = document.createElement("canvas");

      vi.stubGlobal("devicePixelRatio", 2);
      paintSkyfieldCanvas(canvas, painting);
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

      paintSkyfieldCanvas(canvas, {
        ...painting,
        frame: createSkyfieldFrame({
          viewport: { height: 8192, width: 8192 },
        }),
      });

      expect([canvas.width, canvas.height]).toStrictEqual([4096, 4096]);
    });

    it("keeps the style size true to a window past the cap", () => {
      installRecordingContext();

      const canvas = document.createElement("canvas");

      for (const side of [8192, 9000]) {
        paintSkyfieldCanvas(canvas, {
          ...painting,
          frame: createSkyfieldFrame({
            viewport: { height: side, width: side },
          }),
        });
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
