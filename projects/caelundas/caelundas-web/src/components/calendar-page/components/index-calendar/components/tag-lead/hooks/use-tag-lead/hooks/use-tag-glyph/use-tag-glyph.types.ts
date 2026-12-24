// 🏷️ Types

/**
 * The symbol of a tag.
 */
export interface UseTagGlyphResult {
  /**
   * The tag's own icon file, if it has one.
   */
  file: string | undefined;
  /**
   * The symbol, or nothing when the tag has none.
   */
  glyph: string | undefined;
}
