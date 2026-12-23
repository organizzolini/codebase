import {
  ICON_IMAGES,
  ICON_LISTENERS,
  ICON_LOADS,
  ICON_PIXEL_STEP,
  TINTED_ICONS,
} from "./skyfield-paint.constants";

// 🌎 Public Functions

/** An icon's image once loaded; the first ask starts the load. */
export function loadSkyfieldIcon(url: string): HTMLImageElement | undefined {
  let image = ICON_IMAGES.get(url);

  if (image === undefined) {
    image = new Image();
    image.addEventListener("load", notifyIconListeners);
    image.setAttribute("src", url);
    ICON_IMAGES.set(url, image);
  }

  return image.complete && image.naturalWidth > 0 ? image : undefined;
}

/** How many icons have arrived so far. */
export function readSkyfieldIconLoads(): number {
  return ICON_LOADS.count;
}

/** Calls back whenever an icon finishes loading. */
export function subscribeSkyfieldIcons(listener: () => void): () => void {
  ICON_LISTENERS.add(listener);

  return () => {
    ICON_LISTENERS.delete(listener);
  };
}

/** A loaded icon filled with one color, kept by url, color and pixel size. */
export function tintSkyfieldIcon(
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
    // Fitted and centered, as an SVG `<image>` fits its box.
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

// 🔏 Private Functions

/** Tells every listener that an icon has arrived. */
function notifyIconListeners(): void {
  ICON_LOADS.count += 1;

  for (const listener of ICON_LISTENERS) {
    listener();
  }
}
