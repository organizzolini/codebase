import { GLYPH_BY_TAG_NAME } from "../../../../../components/tags/tag-lead/tag-lead-icons.constants";

import type { UseTagGlyphResult } from "./use-tag-glyph.types";

// 🧩 Hook

/**
 * Gives the symbol of a tag by its last two names, else its last, or its body for "Sun Focal".
 */
export function useTagGlyph(label: string): UseTagGlyphResult {
  // 🪝 Hooks

  // 🏗 Setup
  const names = label.split(" / ");
  const name = names.at(-1) ?? label;

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    glyph:
      GLYPH_BY_TAG_NAME[names.slice(-2).join(" / ")] ??
      GLYPH_BY_TAG_NAME[name] ??
      GLYPH_BY_TAG_NAME[name.replace(/ Focal$/u, "")],
  };
}
