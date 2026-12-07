import type { DrawingSize } from "../../../components/meander/meander-card/meander-card.types";

// 🏷️ Types

/**
 * Words a meander's code and wraps its drawing.
 */
export interface UseMeanderCardResult {
  /**
   * The Code shown and copied.
   */
  formatCode: (code: string, repeats: number) => string;
  /**
   * Reads the width and height the API drew an SVG at.
   */
  readDrawingSize: (svg: string) => DrawingSize;
  /**
   * Wraps an SVG document as a data URI an `img` can show.
   */
  toSvgDataUri: (svg: string) => string;
  // TODO: Declare what the hook returns.
}
