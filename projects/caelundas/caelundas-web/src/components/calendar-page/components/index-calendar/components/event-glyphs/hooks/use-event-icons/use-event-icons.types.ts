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
   * An event's symbols as icons in order, or the one file named.
   */
  toGlyphParts: (glyphs: string, name?: string, file?: string) => GlyphPart[];
}
