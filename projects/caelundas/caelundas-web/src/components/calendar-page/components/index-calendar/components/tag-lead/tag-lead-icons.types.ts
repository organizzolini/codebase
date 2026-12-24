// 🏷️ Types

/**
 * What leads a tag's pill: an icon or a symbol.
 */
export interface TagLead {
  /**
   * The symbol's own icon file, drawn unless emojis are set and it has one.
   */
  file?: string;
  kind: "glyph" | "icon";
  value: string;
}
