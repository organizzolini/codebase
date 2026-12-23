import { describe, expect, it, vi } from "vitest";

import {
  createRecordingContext,
  installRecordingContext,
} from "../../../../../../../../../../../testing/browser/recording-context";
import { createSkyfieldPen } from "../../../../../../../../../../../testing/browser/skyfield-scene";

import {
  drawSkyfieldMark,
  readTintedIcon,
  subscribeSkyfieldIcons,
} from "./skyfield-mark.utilities";

const mark = {
  alpha: 0.8,
  diamond: "#111111",
  disc: { alpha: 1, color: "#222222", radius: 5, stroke: "#333333", x: 2 },
  icons: [],
  point: { x: 100, y: 200 },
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
} as const;

/** Makes every image made from now on look loaded, at 20 by 10. */
function loadImages(): HTMLImageElement[] {
  const images: HTMLImageElement[] = [];
  /** An `<img>` that loads a moment later. */
  function createImage(): HTMLImageElement {
    const image = document.createElement("img");

    Object.defineProperties(image, {
      complete: { get: () => images.includes(image) },
      naturalHeight: { value: 10 },
      naturalWidth: { value: 20 },
    });
    queueMicrotask(() => {
      images.push(image);
      image.dispatchEvent(new Event("load"));
    });

    return image;
  }

  // `new Image()` answers with what the stubbed function returns.
  vi.stubGlobal("Image", createImage);

  return images;
}

describe("mark utilities", () => {
  describe(drawSkyfieldMark, () => {
    it("draws the disc, diamond and outlined words about the point", () => {
      const recording = createRecordingContext();

      drawSkyfieldMark(
        createSkyfieldPen(recording.context, { markScale: 2 }),
        mark,
      );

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
      const recording = createRecordingContext();

      drawSkyfieldMark(createSkyfieldPen(recording.context), {
        ...mark,
        point: { x: -500, y: 0 },
      });

      expect(recording.calls).toHaveLength(0);
    });
  });

  describe(readTintedIcon, () => {
    it("answers nothing while loading, then a tinted copy kept by size", async () => {
      const recording = installRecordingContext();
      const images = loadImages();
      const listener = vi.fn<() => void>();
      const unsubscribe = subscribeSkyfieldIcons(listener);

      expect(readTintedIcon("sun.svg", "#ff0000", 13)).toBeUndefined();

      await Promise.resolve();

      const icon = readTintedIcon("sun.svg", "#ff0000", 13);

      expect(listener).toHaveBeenCalledExactlyOnceWith();
      expect(images).toHaveLength(1);
      expect(icon?.width).toBe(16);
      // Twice as wide as tall, so fitted to the width and centered.
      expect(recording.named("drawImage")[0]?.args.slice(1)).toStrictEqual([
        0, 4, 16, 8,
      ]);
      expect(recording.named("fillRect")[0]?.state).toMatchObject({
        fillStyle: "#ff0000",
        globalCompositeOperation: "source-in",
      });
      expect(readTintedIcon("sun.svg", "#ff0000", 14)).toBe(icon);

      unsubscribe();
      vi.unstubAllGlobals();
    });
  });

  describe(subscribeSkyfieldIcons, () => {
    it("stops calling a listener that left", async () => {
      installRecordingContext();
      loadImages();

      const listener = vi.fn<() => void>();

      subscribeSkyfieldIcons(listener)();
      readTintedIcon("moon.svg", "#ffffff", 13);
      await Promise.resolve();

      expect(listener).not.toHaveBeenCalled();

      vi.unstubAllGlobals();
    });
  });
});
