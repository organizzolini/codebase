import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { installRecordingContext } from "../../../../../../../../../testing/browser/recording-context";

import { useSkyfieldIcons } from "./use-skyfield-icons";

const { loadSkyfieldIcon, subscribeSkyfieldIcons, tintSkyfieldIcon } =
  renderHook(() => useSkyfieldIcons()).result.current;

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

/** A glyph in one color, or nothing while its image loads. */
function readTintedIcon(
  url: string,
  color: string,
  size: number,
): HTMLCanvasElement | undefined {
  const image = loadSkyfieldIcon(url);

  return image && tintSkyfieldIcon(image, color, size);
}

describe(useSkyfieldIcons, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useSkyfieldIcons());

    expect(result.current).toStrictEqual({
      loadSkyfieldIcon: expect.any(Function) as unknown,
      readSkyfieldIconLoads: expect.any(Function) as unknown,
      subscribeSkyfieldIcons: expect.any(Function) as unknown,
      tintSkyfieldIcon: expect.any(Function) as unknown,
    });
  });

  describe(tintSkyfieldIcon, () => {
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
