// 🏷️ Types

/**
 * What leads an attribute's pill: an icon or a symbol.
 */
export interface AttributeLead {
  /**
   * The symbol's own icon file, which its emoji can replace.
   */
  file?: string;
  kind: "glyph" | "icon";
  value: string;
}
