// 🏷️ Types

/**
 * What leads a tag's pill: an icon or a symbol.
 */
export interface TagLead {
  /**
   * The symbol's own icon file, which its emoji can replace.
   */
  file?: string;
  kind: "glyph" | "icon";
  value: string;
}
