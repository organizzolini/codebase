import type { FontSize } from "../../../components/reader/font-size-control/font-size-control.types";

// 🏷️ Types

/**
 * Reads, steps and writes the reader's font size.
 */
export interface UseFontSizeResult {
  /** The font size this browser chose, or undefined. */
  readFontSize: () => FontSize | undefined;
  /** The size one step up or down, staying within the range. */
  stepFontSize: (size: FontSize, step: -1 | 1) => FontSize;
  /**
   * Remembers the chosen size in this browser, if storage allows.
   */
  writeFontSize: (size: FontSize) => void;
  // TODO: Declare what the hook returns.
}
