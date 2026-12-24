// 🏷️ Types

/**
 * One piece of an event's symbols: an icon or plain text.
 */
export type GlyphPart =
  | { file: string; id: string; kind: "icon"; symbol: string; url: string }
  | { id: string; kind: "text"; text: string };

/**
 * What event icons gives.
 */
export interface UseEventIconsResult {
  /**
   * Splits an event's symbols into icons in order, or gives the one file named in their place.
   */
  toGlyphParts: (glyphs: string, name?: string, file?: string) => GlyphPart[];
}
