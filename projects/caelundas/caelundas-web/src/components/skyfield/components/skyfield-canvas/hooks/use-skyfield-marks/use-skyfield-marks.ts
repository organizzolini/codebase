import {
  FILE_BY_SYMBOL,
  FILES_BY_COMPOSITE_SYMBOL,
  URL_BY_FILE,
} from "../../../../../calendar-page/components/index-calendar/components/event-glyphs/hooks/use-event-icons/use-event-icons.constants";
import {
  SPACES,
  WORD_START,
} from "../../../../../layouts/components/layout-sections/components/layout-timeline/hooks/use-event-label/use-event-label.constants";

import type {
  SkyfieldPath,
  SkyfieldStroke,
} from "../use-skyfield-shapes/use-skyfield-shapes.types";
import type {
  SkyfieldCurve,
  SkyfieldFrame,
} from "../use-skyfield-view/use-skyfield-view.types";
import type { UseSkyfieldMarksResult } from "./use-skyfield-marks.types";

// 🧩 Hook

/**
 * Gives the scales, strokes, curves and symbols marks are built from.
 */
export function useSkyfieldMarks(): UseSkyfieldMarksResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    computeMarkScale,
    computeStrokeScale,
    resolveSkyfieldIconFiles,
    scaleStroke,
    shapeCurves,
    splitEventLabelSymbols,
  };
}

// 🔏 Private Functions

/** Upright marks grow with the zoom only past the bounds of their size. */
function computeMarkScale(zoom: number): number {
  return zoom * Math.min(2.4, Math.max(0.45, 1 / zoom));
}

/** Multiplies line widths: the tuning view shrinks them with the sky. */
function computeStrokeScale({ tuning, zoom }: SkyfieldFrame): number {
  return tuning ? zoom : 1;
}

/** Resolves a symbol string, or the file drawn in its place, into ordered icon files and URLs. */
function resolveSkyfieldIconFiles(
  symbols: string,
  ownFile?: string,
): readonly { file: string; url: string }[] {
  const files: (string | undefined)[] = [];
  const icons: { file: string; url: string }[] = [];

  if (ownFile === undefined) {
    for (const character of symbols) {
      files.push(
        ...(FILES_BY_COMPOSITE_SYMBOL[character] ?? [
          FILE_BY_SYMBOL[character],
        ]),
      );
    }
  } else {
    files.push(ownFile);
  }

  for (const file of files) {
    const url = file === undefined ? undefined : URL_BY_FILE[file];

    if (file !== undefined && url !== undefined) {
      icons.push({ file, url });
    }
  }

  return icons;
}

/** A stroke with its width and dash scaled. */
function scaleStroke(stroke: SkyfieldStroke, scale: number): SkyfieldStroke {
  return {
    ...stroke,
    dash: stroke.dash?.map((dash) => dash * scale),
    width: stroke.width * scale,
  };
}

/** A path for each curve that meets the canvas, each stroked on its own. */
function shapeCurves(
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
function splitEventLabelSymbols(text: string): {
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
