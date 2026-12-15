// 🏷️ Types

/**
 * One piece of an event's symbols: an icon or plain text.
 */
export type GlyphPart =
  | { file: string; id: string; kind: "icon"; symbol: string; url: string }
  | { id: string; kind: "text"; text: string };

/**
 * What calendar icons gives.
 */
export interface UseCalendarIconsResult {
  /**
   * Splits an event's symbols into icons, one per symbol in order.
   */
  toGlyphParts: (glyphs: string, name?: string) => GlyphPart[];
}
