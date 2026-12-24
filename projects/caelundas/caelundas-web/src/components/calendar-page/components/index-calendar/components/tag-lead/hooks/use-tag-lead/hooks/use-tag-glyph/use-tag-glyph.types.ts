// 🏷️ Types

/**
 * The symbol of a tag.
 */
export interface UseTagGlyphResult {
  /**
   * The tag's own icon file, or nothing when its symbol's icon is its own.
   */
  file: string | undefined;
  /**
   * The symbol, or nothing when the tag has none.
   */
  glyph: string | undefined;
}
