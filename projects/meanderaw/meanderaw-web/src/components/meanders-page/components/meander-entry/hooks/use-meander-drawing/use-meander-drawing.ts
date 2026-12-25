import type { MeanderRow } from "../../../../meanders-page.types";
import type { UseMeanderDrawingResult } from "./use-meander-drawing.types";

// 🧩 Hook

/** A meander's one repeat from the API, tiled into an image. */
export function useMeanderDrawing(
  meander: Readonly<Pick<MeanderRow, "columns" | "repeats" | "svg">>,
  repeats: number,
): UseMeanderDrawingResult {
  // 🪝 Hooks

  // 🏗 Setup
  const [, width = "0", height = "0", ink = ""] =
    /<svg[^>]*\swidth="([\d.]+)"[^>]*\sheight="([\d.]+)"[^>]*>([\s\S]*)<\/svg>/u.exec(
      meander.svg,
    ) ?? [];
  // A drawing repeated is its one repeat moved along, borders and all, so
  // changing that asks nobody. The margins together are half a column wide.
  const columns = meander.columns * meander.repeats;
  const period = (Number(width) * columns) / (columns + 0.5);
  const tiled = Number(width) + (repeats - 1) * period;
  const copies = Array.from(
    { length: repeats - 1 },
    (_, index) => `<use href="#unit" x="${String((index + 1) * period)}"/>`,
  ).join("");
  const svg = `<svg width="${String(tiled)}" height="${height}" viewBox="0 0 ${String(tiled)} ${height}" fill="none" xmlns="http://www.w3.org/2000/svg"><g id="unit">${ink}</g>${copies}</svg>`;

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    height: Number(height),
    source: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`,
    width: tiled,
  };
}
