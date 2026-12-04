import { useMemo } from "react";

import { FALLBACK_DRAWING_SIZE } from "../../../components/meander/meander-card/meander-card.constants";

import type { DrawingSize } from "../../../components/meander/meander-card/meander-card.types";
import type { UseMeanderCardResult } from "./use-meander-card.types";

// 🧩 Hook

/**
 * Words a meander's code and wraps its drawing.
 */
export function useMeanderCard(): UseMeanderCardResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * Wraps an SVG document as a data URI an `img` can show, never as page markup.
     */
    const toSvgDataUri = (svg: string): string => {
      return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    };
    /**
     * Reads the width and height the API drew an SVG at, else a fallback.
     */
    const readDrawingSize = (svg: string): DrawingSize => {
      const match = /<svg[^>]*\swidth="([\d.]+)"[^>]*\sheight="([\d.]+)"/u.exec(
        svg,
      );

      return match?.[1] !== undefined && match[2] !== undefined
        ? { height: Number(match[2]), width: Number(match[1]) }
        : FALLBACK_DRAWING_SIZE;
    };
    /**
     * The Code shown and copied, with its repeats spelled `r<n>` as the Code format does.
     */
    const formatCode = (code: string, repeats: number): string => {
      return `${code}r${repeats}`;
    };

    return { formatCode, readDrawingSize, toSvgDataUri };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
