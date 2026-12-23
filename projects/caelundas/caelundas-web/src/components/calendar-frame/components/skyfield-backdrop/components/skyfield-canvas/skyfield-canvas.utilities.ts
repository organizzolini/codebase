import {
  FILE_BY_SYMBOL,
  FILES_BY_COMPOSITE_SYMBOL,
  URL_BY_FILE,
  VARIATION_SELECTORS,
} from "../../../../../calendar-page/components/index-calendar/components/event-glyphs/hooks/use-event-icons/use-event-icons.constants";
import {
  SPACES,
  WORD_START,
} from "../../../../../layouts/components/layout-sections/components/layout-timeline/hooks/use-event-label/use-event-label.constants";

import type {
  SkyfieldPath,
  SkyfieldStroke,
} from "./hooks/use-skyfield-shapes/use-skyfield-shapes.types";
import type {
  SkyfieldCurve,
  SkyfieldFrame,
} from "./hooks/use-skyfield-view/use-skyfield-view.types";
import type { SkyfieldStyle } from "./skyfield-canvas.types";

// 🌎 Public Functions

/** Upright marks grow with the zoom only past the bounds of their size. */
export function computeMarkScale(zoom: number): number {
  return zoom * Math.min(2.4, Math.max(0.45, 1 / zoom));
}

/** Multiplies line widths: the tuning view shrinks them with the sky. */
export function computeStrokeScale(
  { zoom }: SkyfieldFrame,
  { tuning }: SkyfieldStyle,
): number {
  return tuning ? zoom : 1;
}

/** Resolves a Caelundas symbol string into its ordered icon asset files and URLs. */
export function resolveSkyfieldIconFiles(
  symbols: string,
): readonly { file: string; url: string }[] {
  const icons: { file: string; url: string }[] = [];

  for (const character of symbols) {
    if (VARIATION_SELECTORS.has(character)) {
      continue;
    }

    const files = FILES_BY_COMPOSITE_SYMBOL[character] ?? [
      FILE_BY_SYMBOL[character],
    ];

    for (const file of files) {
      const url = file === undefined ? undefined : URL_BY_FILE[file];

      if (file !== undefined && url !== undefined) {
        icons.push({ file, url });
      }
    }
  }

  return icons;
}

/** A stroke with its width and dash scaled. */
export function scaleStroke(
  stroke: SkyfieldStroke,
  scale: number,
): SkyfieldStroke {
  return {
    ...stroke,
    dash: stroke.dash?.map((dash) => dash * scale),
    width: stroke.width * scale,
  };
}

/** A path for each curve that meets the canvas, each stroked on its own. */
export function shapeCurves(
  curves: readonly SkyfieldCurve<unknown>[],
  stroke: SkyfieldStroke,
): SkyfieldPath[] {
  const paths: SkyfieldPath[] = [];

  for (const { runs, visible } of curves) {
    if (visible) {
      paths.push({ kind: "path", runs, stroke });
    }
  }

  return paths;
}

/** Splits leading event symbols from an English event name, matching `useEventLabel`. */
export function splitEventLabelSymbols(text: string): {
  label: string;
  symbols: string;
} {
  const boundary = text.search(WORD_START);
  const symbols =
    boundary <= 0 ? "" : text.slice(0, boundary).replaceAll(SPACES, "");

  return symbols === ""
    ? { label: text, symbols: "" }
    : { label: text.slice(boundary).trim(), symbols };
}

// 🔏 Private Functions
