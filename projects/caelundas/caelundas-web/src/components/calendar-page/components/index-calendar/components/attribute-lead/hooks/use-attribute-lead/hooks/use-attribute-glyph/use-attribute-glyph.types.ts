// 🏷️ Types

/**
 * The symbol of an attribute.
 */
export interface UseAttributeGlyphResult {
  /**
   * The attribute's own icon file, if it has one.
   */
  file: string | undefined;
  /**
   * The symbol, or nothing when the attribute has none.
   */
  glyph: string | undefined;
}
