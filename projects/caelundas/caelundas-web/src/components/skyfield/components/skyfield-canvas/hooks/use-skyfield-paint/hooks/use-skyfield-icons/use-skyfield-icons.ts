import {
  ICON_IMAGES,
  ICON_LISTENERS,
  ICON_LOADS,
  ICON_PIXEL_STEP,
  TINTED_ICONS,
} from "../../skyfield-paint.constants";

import type { UseSkyfieldIconsResult } from "./use-skyfield-icons.types";

// 🧩 Hook

/**
 * Loads, tints and announces the icons the canvas draws.
 */
export function useSkyfieldIcons(): UseSkyfieldIconsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    loadSkyfieldIcon,
    readSkyfieldIconLoads,
    subscribeSkyfieldIcons,
    tintSkyfieldIcon,
  };
}

// 🔏 Private Functions

/** An icon's image once loaded; the first ask starts the load. */
function loadSkyfieldIcon(url: string): HTMLImageElement | undefined {
  let image = ICON_IMAGES.get(url);

  if (image === undefined) {
    image = new Image();
    image.addEventListener("load", notifyIconListeners);
    image.setAttribute("src", url);
    ICON_IMAGES.set(url, image);
  }

  return image.complete && image.naturalWidth > 0 ? image : undefined;
}

/** Tells every listener that an icon has arrived. */
function notifyIconListeners(): void {
  ICON_LOADS.count += 1;

  for (const listener of ICON_LISTENERS) {
    listener();
  }
}

/** How many icons have arrived so far. */
function readSkyfieldIconLoads(): number {
  return ICON_LOADS.count;
}

/** Calls back whenever an icon finishes loading. */
function subscribeSkyfieldIcons(listener: () => void): () => void {
  ICON_LISTENERS.add(listener);

  return () => {
    ICON_LISTENERS.delete(listener);
  };
}

/** A loaded icon filled with one color, kept by url, color and pixel size. */
function tintSkyfieldIcon(
  image: HTMLImageElement,
  color: string,
  size: number,
): HTMLCanvasElement | undefined {
  const pixels = Math.ceil(size / ICON_PIXEL_STEP) * ICON_PIXEL_STEP;
  const key = `${image.src}|${color}|${String(pixels)}`;

  if (TINTED_ICONS.has(key)) {
    return TINTED_ICONS.get(key);
  }

  const tinted = document.createElement("canvas");

  Object.assign(tinted, { height: pixels, width: pixels });

  const context = tinted.getContext("2d");

  if (context !== null) {
    // Fitted and centered in its box, keeping its shape.
    const fit = pixels / Math.max(image.naturalWidth, image.naturalHeight);
    const width = image.naturalWidth * fit;
    const height = image.naturalHeight * fit;

    context.drawImage(
      image,
      (pixels - width) / 2,
      (pixels - height) / 2,
      width,
      height,
    );
    Object.assign(context, {
      fillStyle: color,
      globalCompositeOperation: "source-in",
    });
    context.fillRect(0, 0, pixels, pixels);
    TINTED_ICONS.set(key, tinted);
  }

  return TINTED_ICONS.get(key);
}
